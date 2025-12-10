# HR Workflow Designer - Full

This is a ready-to-run Vite + React project implementing a visual workflow editor with:
- Drag & drop nodes
- Move nodes with mouse
- Connect nodes using Shift+click (first click selects source)
- Stateful node types:
  - Approval: set outcome and threshold
  - Automated: select action and provide params
  - Task/Start/End: description
- Visual simulation with animated node/edge highlights and execution log
- Export/Import workflow JSON

How to run:
1. Unzip the project and open in VS Code.
2. Install dependencies:
   npm install
   (If you get peer-dep errors, run: npm install --legacy-peer-deps)
3. Start dev server:
   npm run dev
4. Open the URL printed in the terminal.

Basic usage:
- Drag nodes from the left into canvas.
- Position nodes.
- Shift+click source node, then Shift+click target to connect.
- Select a node on the right to edit its details.
- Click Run Simulation to animate the workflow.
