// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
const vscode = require('vscode');

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
    console.log('hex-compare is active');

    // Register open command to show the webview
    const openDisposable = vscode.commands.registerCommand('hex-compare.open', () => setupTextBoxes(context));
    context.subscriptions.push(openDisposable);

    // Keep the example helloWorld command for compatibility
    const helloDisposable = vscode.commands.registerCommand('hex-compare.helloWorld', function () {
        vscode.window.showInformationMessage('Hello World from hex-compare!');
    });
    context.subscriptions.push(helloDisposable);
}

// 主体功能：设置侧边栏文本框并获取报文和掩码
// 在侧边栏设置文本框
function setupTextBoxes(context) {
    // 创建侧边栏面板，启用脚本
    const panel = vscode.window.createWebviewPanel(
        'hexCompare',
        'Hex Compare',
        vscode.ViewColumn.One,
        { enableScripts: true }
    );

    panel.webview.html = getWebviewContent();
        panel.webview.onDidReceiveMessage(
            message => {
                if (message.command === 'compare') {
                    const origHex = sanitizeHex(message.originalPacket);
                    const expectHex = sanitizeHex(message.expectedPacket);
                    const maskHex = sanitizeHex(message.mask);

                    const orig = parseHexStringToHalfByteArray(origHex);
                    const expect = parseHexStringToHalfByteArray(expectHex);
                    const mask = parseHexStringToHalfByteArray(maskHex);

                    const display = halfBytesToHexString(orig);
                    const highlights = computeHalfbyteHighlights(orig, expect, mask);

                    panel.webview.postMessage({ command: 'result', display, highlights });
                }
            },
            undefined,
            context.subscriptions
        );
}

// 获取 Webview 的 HTML 内容
function getWebviewContent() {
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Hex Compare</title>
            <style>
                textarea { width: 95%; height: 100px; margin: 6px 0; }
                body { font-family: sans-serif; padding: 10px }
                .hex-result { white-space: pre; font-family: monospace; border: 1px solid #ccc; padding: 8px; }
                .hex-result .hl { background: rgba(255,0,0,0.35); }
            </style>
        </head>
        <body>
            <h1>Hex Compare</h1>
            <textarea id="originalPacket" placeholder="Enter Original Packet"></textarea>
            <textarea id="expectedPacket" placeholder="Enter Expected Packet"></textarea>
            <textarea id="mask" placeholder="Enter Mask"></textarea>
            <button onclick="comparePackets()">Compare</button>
            <div>
                <h3>Result</h3>
                <div id="result" class="hex-result"></div>
            </div>
            <script>
                const vscode = acquireVsCodeApi();
                function comparePackets() {
                    const originalPacket = document.getElementById('originalPacket').value;
                    const expectedPacket = document.getElementById('expectedPacket').value;
                    const mask = document.getElementById('mask').value;
                    vscode.postMessage({
                        command: 'compare',
                        originalPacket,
                        expectedPacket,
                        mask
                    });
                }

                // 接收来自扩展的消息并渲染结果
                window.addEventListener('message', event => {
                    const msg = event.data;
                    if (msg.command === 'result') {
                        const display = msg.display || '';
                        const highlights = new Set(msg.highlights || []);
                        const container = document.getElementById('result');
                        let html = '';
                        for (let i = 0; i < display.length; i++) {
                            const ch = display[i];
                            if (highlights.has(i)) html += '<span class="hl">' + ch + '</span>';
                            else html += ch;
                        }
                        container.innerHTML = html;
                    }
                });
            </script>
        </body>
        </html>
    `;
}

// 从文本框获取报文和掩码
function getPacketsAndMask() {
    const originalPacketInput = vscode.window.activeTextEditor.document.getText();
    const expectedPacketInput = vscode.window.activeTextEditor.document.getText();
    const maskInput = vscode.window.activeTextEditor.document.getText();
    const originalPacket = parseHexStringToHalfByteArray(originalPacketInput);
    const expectedPacket = parseHexStringToHalfByteArray(expectedPacketInput);
    const mask = parseHexStringToHalfByteArray(maskInput);
    return { originalPacket, expectedPacket, mask };
}

// 将十六进制字符串解析为字节数组的辅助函数
function sanitizeHex(s) {
    return (s || '').replace(/[^0-9a-fA-F]/g, '');
}

// 半字节解析：每个 hex 字符作为一个半字节元素
function parseHexStringToHalfByteArray(hexString) {
    const arr = [];
    const hex = sanitizeHex(hexString);
    for (let i = 0; i < hex.length; i++) {
        const ch = hex.charAt(i);
        const v = parseInt(ch, 16);
        arr.push(Number.isNaN(v) ? 0 : v);
    }
    return arr;
}

function halfBytesToHexString(halfbytes) {
    return (halfbytes || []).map(b => (b & 0xf).toString(16)).join('');
}

function computeHalfbyteHighlights(originalPacket, expectedPacket, mask) {
    const highlights = [];
    const n = Math.min(originalPacket.length, expectedPacket.length);
    for (let i = 0; i < n; i++) {
        const m = (mask && mask[i] != null) ? mask[i] & 0xf : 0xf;
        if (((originalPacket[i] & m) !== (expectedPacket[i] & m))) {
            highlights.push(i);
        }
    }
    return highlights;
}

// 这里是高亮显示不同位置的逻辑
async function highlightDifferences(originalPacket, expectedPacket, mask) {
    const display = halfBytesToHexString(originalPacket);
    const doc = await vscode.workspace.openTextDocument({ content: display });
    const editor = await vscode.window.showTextDocument(doc, { preview: false });

    const deco = vscode.window.createTextEditorDecorationType({ backgroundColor: 'rgba(255,0,0,0.35)' });
    const ranges = [];

    const n = Math.min(originalPacket.length, expectedPacket.length);
    for (let i = 0; i < n; i++) {
        const m = (mask && mask[i] != null) ? mask[i] : 0xf;
        if (((originalPacket[i] & m) !== (expectedPacket[i] & m))) {
            const start = doc.positionAt(i);
            const end = doc.positionAt(i + 1);
            ranges.push(new vscode.Range(start, end));
        }
    }

    editor.setDecorations(deco, ranges);
}

// 高亮显示指定位置的辅助函数
function highlightPosition(position) {
    // 实现高亮显示逻辑，例如在编辑器中添加装饰器
    console.log(`Highlighting position: ${position}`);
}

// This method is called when your extension is deactivated
function deactivate() {}

module.exports = {
    activate,
    deactivate
}
