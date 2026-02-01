# hex-compare README

这是一个 vscode 16 进制比较器插件。在基于掩码的前提下，直接高亮原始报文和预期报文的不同位置。

## Features

示例 Sample：

```
[20:23:17.639] [INS 0][INFO][PACKET] ::Receive packet data =
  LogicPort = [intfId=0 portId=0 chnlId=1] PktLen = 58
    Packet = {
      20202020 20201010 10101010 81000007 86dd6000 00000000 3bfefec0 a3b00000
      01020200 0000c101 0202fec0 00000000 01020200 0000c101 0201
    }
[20:23:17.639] [INS 0][INFO][PACKET] ::Expect packet data =
  LogicPort = [intfId=0 portId=0 chnlId=1] PktLen = 58
    Packet = {
      20202020 20201010 10101010 81000007 86dd6000 00000000 3bfefec0 a3b00000
      01020200 0000c101 0202fec0 00000000 01020200 0000c101 0201
    }
[20:23:17.639] [INS 0][INFO][PACKET] ::Expect packet mask =
  LogicPort = [intfId=0 portId=0 chnlId=1] PktLen = 58
    Packet = {
      ffffffff ffffffff ffffffff ffff0fff fffff000 00000000 ff00ffff ffffffff 
      ffffffff ffffffff ffffffff ffffffff ffffffff ffffffff ffff 
    }
```

这个插件可以在把这段文本复制到侧边栏的文本框后，自动基于掩码将值不同的位置背景色标红。

Describe specific features of your extension including screenshots of your extension in action. Image paths are relative to this README file.

For example if there is an image subfolder under your extension project workspace:

\!\[feature X\]\(images/feature-x.png\)

> Tip: Many popular extensions utilize animations. This is an excellent way to show off your extension! We recommend short, focused animations that are easy to follow.

## Requirements

If you have any requirements or dependencies, add a section describing those and how to install and configure them.

## Extension Settings

Include if your extension adds any VS Code settings through the `contributes.configuration` extension point.

For example:

This extension contributes the following settings:

* `myExtension.enable`: Enable/disable this extension.
* `myExtension.thing`: Set to `blah` to do something.

## Known Issues

Calling out known issues can help limit users opening duplicate issues against your extension.

## Release Notes

Users appreciate release notes as you update your extension.

### 1.0.0

Initial release of ...

### 1.0.1

Fixed issue #.

### 1.1.0

Added features X, Y, and Z.

---

## Working with Markdown

You can author your README using Visual Studio Code.  Here are some useful editor keyboard shortcuts:

* Split the editor (`Cmd+\` on macOS or `Ctrl+\` on Windows and Linux)
* Toggle preview (`Shift+Cmd+V` on macOS or `Shift+Ctrl+V` on Windows and Linux)
* Press `Ctrl+Space` (Windows, Linux, macOS) to see a list of Markdown snippets

## For more information

* [Visual Studio Code's Markdown Support](http://code.visualstudio.com/docs/languages/markdown)
* [Markdown Syntax Reference](https://help.github.com/articles/markdown-basics/)

**Enjoy!**
