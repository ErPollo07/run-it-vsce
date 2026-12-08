# Run it Technical analysis

This extension make you create fast macros for your scripts or commands

## UI Description

The extension creates a new activity bar panel.
In the panel there are a list of cards.

### Cards

Every card has:
- `type`: type of the input field that can be `path` or `command`
- `input`: the input field
- `run button`
- `sorting handle`: A simple handle to drag the cards

## Extension Description

The extension create a new [view container](https://code.visualstudio.com/api/ux-guidelines/views#view-containers) in the [activity bar](https://code.visualstudio.com/api/ux-guidelines/activity-bar).
The view container displays a [webview](https://code.visualstudio.com/api/extension-guides/webview) called Commands.

The webview has three view buttons:
- add: Add a new command
- save: Save the current commands to a workspace file
- refresh: Read the commands from the workspace file. Useful if a commands doesn't refresh automatically.

The webview displays the commands created by the user.

### How a command is display

Every commands is displayed like this:

![command mockup](/mock/command_card.excalidraw.svg)

## Backend description

### Entry class

Every command is represented with an instance of the Entry class.

The entry class has three attributes:
- name: the unique name of the command.
- type: the entry can be a _path_ to a script or a _command_ that can be executed in the terminal.
- content: the path of the file or command to execute.

### Flow of buttons

The flow of buttons are described in the following mockup.

![flow](/mock/flow.excalidraw.svg)
