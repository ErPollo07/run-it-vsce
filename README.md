# RunIt - Quick Commands

**Save the commands you run every day and launch them with one click.**

RunIt adds a panel to the Activity Bar where you keep a list of terminal commands and scripts for your project: build, test, deploy, start the server, clean the cache… Each one becomes a card with a ▷ button: click it and the command runs in the integrated terminal, from the root of your workspace.

The commands are saved per workspace in `.vscode/settings.json`, so each project has its own list and you can commit it to share it with your team.

<!-- IMAGE: screenshot of the whole RunIt panel with 3-4 commands, e.g. "Build", "Test", "Start server". -->
![RunIt panel](images/overview.png)

## Features

### Add a command

Click **+** in the panel title bar, type a name and the command to run. That's it.

<!-- GIF: click on +, type the name, Enter, type the command, Enter, the new card appears. -->
![Add a command](images/add-command.gif)

### Run it with one click

The ▷ button sends the command to a terminal called **RunIt**. The same terminal is reused for every run, and it starts in the root folder of your workspace.

<!-- GIF: click ▷ on a card, the RunIt terminal opens and the command runs. -->
![Run a command](images/run-command.gif)

### Edit, rename and delete

- Change a command directly in its field: it is saved when you press **Enter** or leave the field.
- Rename it with the ✎ button.
- Remove it with the 🗑 button.

<!-- GIF: edit the text of a command + Enter, then rename it with the pencil, then delete another one. -->
![Edit, rename and delete](images/edit-command.gif)

### Run the commands using the keyboard shortcuts

The commands from 1 to 9 can be executed using `ctrl + k` and the number of the command

<!-- GIF: run two commands using the shortcuts. -->
![Running commands using keyboard shortcut](images/keyboard-shortcut.gif)

### Reorder with drag and drop

Drag a card by its handle on the left to put your most used commands at the top. The order is saved too.

<!-- GIF: drag a card from the bottom to the top of the list. -->
![Reorder the commands](images/reorder.gif)

### Fits your theme

The panel uses the colors of your current theme, so it looks native with any light, dark or high contrast theme.

<!-- IMAGE (optional): the same panel side by side with a dark and a light theme. -->
![Light and dark themes](images/themes.png)

## Where the commands are saved

Every change is saved automatically in the workspace settings (`.vscode/settings.json`) under `runit.commands`:

```json
{
  "runit.commands": [
    { "name": "Build", "content": "npm run compile" },
    { "name": "Test", "content": "npm test" }
  ]
}
```

You can also edit this list by hand: VS Code suggests the fields while you type. After a manual edit, click the **↻ Refresh** button in the panel to reload it.

## Extension Settings

| Setting               | Description                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `runit.commands`      | The list of commands of the workspace. Each command has a `name` (unique) and a `content` (the command line to run).            |
| `runit.showShortcuts` | Show the default keyboard shortcut next to the first nine commands (default: `true`). Turn it off if you changed the shortcuts. |

## Tips

- **Commands run in your default shell.** RunIt sends the text to the terminal exactly as you wrote it, so write it as you would type it in that shell. For example, a script in the workspace is `./build.sh` in bash and `.\build.ps1` in PowerShell. You can change the default shell with the command **Terminal: Select Default Profile**.
- **Windows PowerShell 5.1 and `>`.** In Windows PowerShell 5.1, `echo text > file.txt` writes the file in UTF-16, which many tools read as garbled text. PowerShell 7 writes UTF-8: install it with `winget install Microsoft.PowerShell` and select it as the default terminal profile.
- **The RunIt terminal is reused.** If a command changes folder (`cd ...`), the next command starts from that folder. Close the RunIt terminal to start again from the workspace root.

## Requirements

- VS Code 1.146 or newer.
- A folder or workspace must be open, because the commands are saved in its settings.

## Known Issues

- In a multi-root workspace the commands are saved in the `.code-workspace` file, and the terminal starts in the first folder of the workspace.

## Support

If you like this extension, you can support me here:

<a href="https://buymeacoffee.com/erpollo"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="50"></a>

## Release Notes

See the [CHANGELOG](CHANGELOG.md).

## License

RunIt is released under the [GNU Affero General Public License v3.0 or later](LICENSE).
