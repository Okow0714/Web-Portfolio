// One click: a "Change request" button in the status bar that opens the picker
// (.vscode/edit-picker.html) in the default browser. It appears only in a window whose
// folder has that file, so other projects are left alone.
// Rebuild and reinstall after editing: python .vscode/picker-button/build.py
const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

function pickerFile() {
    for (const f of vscode.workspace.workspaceFolders || []) {
        const p = path.join(f.uri.fsPath, '.vscode', 'edit-picker.html');
        if (fs.existsSync(p)) return p;
    }
    return null;
}

function activate(context) {
    const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 1000);
    item.text = '$(edit) Change request';
    item.tooltip = 'Open the change-request picker in the browser';
    item.command = 'khanjp.openPicker';

    context.subscriptions.push(item, vscode.commands.registerCommand('khanjp.openPicker', () => {
        const p = pickerFile();
        if (!p) { vscode.window.showWarningMessage('No .vscode/edit-picker.html in this folder.'); return; }
        vscode.env.openExternal(vscode.Uri.file(p));
    }));

    const refresh = () => (pickerFile() ? item.show() : item.hide());
    refresh();
    context.subscriptions.push(vscode.workspace.onDidChangeWorkspaceFolders(refresh));
}

function deactivate() {}

module.exports = { activate, deactivate };
