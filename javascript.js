//allowed directions top,bottom,left,right 
let outerBox = document.querySelector(".gridbox");
let mode = "none"; //to handle cellclick
let StartCell = null; //to store strat cell and end cell
let EndCell = null;
let array = []; //to store obstacle positions
let divArray = []; //to store cell addresses for animation
let queue = []; //for BFS and DFS
let visited = []; //to check whether the cell is visited or not during bfs and dfs
let VisitedOrder = []; //for animation order
let ShortestPath = []; //to backtrack shortest path for bfs
let dfsPath = []; // to store path of dfs
let dr = [-1, 0, 1, 0]; //to explore all directions during bfs and dfs
let dc = [0, 1, 0, -1];


//creating a 2d array for BFS and DFS and divarray initializing
function arrayCreation(r, c) {
    array = Array.from({ length: r }, () => Array(c).fill(1));
    divArray = Array.from({ length: r }, () => Array(c));
    visited = Array.from({ length: r }, () => Array(c).fill(0));
    ShortestPath = Array.from({ length: r }, () => Array(c));
}

//mode setting
function setMode(modeType) {
    if (mode !== "none") {
        let previousBtn = document.getElementById(mode);
        previousBtn.classList.remove("btnStyle");
    }
    let btn = document.getElementById(modeType);
    btn.classList.add("btnStyle");
    mode = modeType;
}



//displaying grid
function Create() {
    //Resetting everythimg to its initial state
    StartCell=null;
    EndCell=null;

    //TO REMOVE RESULT BOX IF PRESENT
    let parent2=document.querySelector(".result");
     parent2.replaceChildren();
    

     //to remove previous grid
    outerBox.replaceChildren();
    let r = parseInt(document.getElementById('Rows').value);
    let c = parseInt(document.getElementById('Columns').value);

    //row and column number limitation
    if(r>50 || c>50 || r<1 || c<1){
        alert("rows and columns should be between 1 and 50");
        return;
    }
    outerBox.style.gridTemplateColumns = `repeat(${c},1fr)`;
    outerBox.style.gridTemplateRows = `repeat(${r},1fr)`;
    arrayCreation(r, c);
    for (let i = 0; i < r; i++) {
        for (let j = 0; j < c; j++) {
            let block = document.createElement("div");
            block.classList.add("cell");
            block.setAttribute("row", i);
            block.setAttribute("column", j);
            block.onclick = () => cellClick(block, i, j);
            outerBox.append(block);
            divArray[i][j] = block;
        }
    }

}


// handling cell modes
function cellClick(cell, i, j) {
    if (mode == "start") {
        if (StartCell == cell) return;
        if (StartCell) {
            StartCell.classList.remove("start");
            StartCell.innerText = '';
        }
        if (EndCell == cell) {
            EndCell.classList.remove("end");
            EndCell.innerText = '';
            EndCell = null;
        }
        else if (array[i][j] === 0) {
            cell.classList.remove("obstacle");
            console.log("removing obstacle");
            cell.innerText = '';
        }
        cell.classList.add("start");
        cell.innerText = "S";
        StartCell = cell;
        array[i][j] = 1;
    }
    else if (mode == "end") {
        if (EndCell == cell) return;
        if (EndCell) {
            EndCell.classList.remove("end");
            EndCell.innerText = '';
        }
        if (StartCell == cell) {
            StartCell.classList.remove("start");
            StartCell.innerText = '';
            StartCell = null;
        }
        else if (array[i][j] == 0) {
            cell.classList.remove("obstacle");
            cell.innerText = '';
        }
        cell.classList.add("end");
        cell.innerText = "E";
        EndCell = cell;
        array[i][j] = 1;
    }
    else if (mode == "obstacles") {
        if (array[i][j] === 0) {
            cell.classList.remove("obstacle");
            cell.innerText = '';
            array[i][j] = 1;
            return
        }
        if (StartCell == cell) {
            StartCell.classList.remove("start");
            StartCell.innerText = '';
            StartCell = null;
        }
        else if (EndCell === cell) {
            EndCell.classList.remove("end");
            EndCell.innerText = '';
            EndCell = null;
        }
        cell.classList.add("obstacle");
        array[i][j] = 0;
    }
    else {
        alert('please select mode');
    }
}

//to restore vivited states to their initial position
function restoreVisStates(r, c) {
    visited = Array.from({ length: r }, () => Array(c).fill(0));
}

//bfs
async function BFS() {
    //mode highlighting
    let previousBtn = document.getElementById(mode);
    previousBtn.classList.remove("btnStyle");
    let Btn = document.getElementById("bfs");
    Btn.classList.add("btnStyle");
    mode = "bfs";

    if (StartCell == null || EndCell == null) {
        alert("please place both start and end positions");
        return;
    }
    //actual no.of rows and columns in grid
    let r = parseInt(document.getElementById('Rows').value);
    let c = parseInt(document.getElementById('Columns').value);


    // calling funtion to restore visited states if previously an algorithm was explored
    restoreVisStates(r, c);

    //removing previous animation;
    for (var i = 0; i < r; i++) {
        for (var j = 0; j < c; j++) {
            divArray[i][j].classList.remove("visiting");
            divArray[i][j].classList.remove("final");
        }
    }


    //resetting everything to its initial state
    queue = [];
    let Distance = -1; //to count shortest distance




    //sr,sc->starting cell row and column
    //er,ec->ending cell row and column
    let sr = parseInt(StartCell.getAttribute("row"));
    let sc = parseInt(StartCell.getAttribute("column"));
    let er = parseInt(EndCell.getAttribute("row"));
    let ec = parseInt(EndCell.getAttribute("column"));
    console.log(sr, sc, er, ec);

    queue.push([sr, sc]);
    visited[sr][sc] = 1;
    while (queue.length != 0) {
        let len = queue.length;
        Distance++;
        for (let k = 0; k < len; k++) {
            let [row, col] = queue.shift();
            VisitedOrder.push([row, col]);
            if (row == er && col == ec) {
                console.log(Distance);
                console.log(VisitedOrder);
                console.log(ShortestPath);
                let x= VisitedOrder.length;
                let y=Distance;
                await AnimateGridBFS(1);
                displayResult("BFS",x,y,"yes");
                return;
            } //reached destination
            
            //exploring  all four directions
            for (let i = 0; i < 4; i++) {
                let delrow = dr[i];
                let delcol = dc[i];
                let nr = row + delrow;
                let nc = col + delcol;
                if (nr >= 0 && nr < r && nc >= 0 && nc < c && !visited[nr][nc] && array[nr][nc] == 1) {
                    queue.push([nr, nc]);
                    visited[nr][nc] = 1;
                    //to store from which cell this cell is reached;
                    //D-from bottom cell,likewise L->left,  T->top R->right
                    if (i == 0) ShortestPath[nr][nc] = 'D';
                    else if (i == 1) ShortestPath[nr][nc] = 'L';
                    else if (i == 2) ShortestPath[nr][nc] = 'T';
                    else ShortestPath[nr][nc] = 'R';
                }
            }
        }
    }
    let len= VisitedOrder.length;
    await AnimateGridBFS(0);
    displayResult("BFS", len, 0, "No");
}



function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
//Animating bfs visited order
async function AnimateGridBFS(isFound) {
    await delay(2000);
    while (VisitedOrder.length != 0) {
        let [r, c] = VisitedOrder.shift();
        let cell = divArray[r][c];
        cell.classList.add("visiting");
        if (cell == EndCell) break;
        await delay(500);
    }
    if(!isFound) return;
    await delay(2500);
    await animateFinalPathBFS();
}


async function animateFinalPathBFS() {
    let sr = parseInt(StartCell.getAttribute("row"));
    let sc = parseInt(StartCell.getAttribute("column"));
    let er = parseInt(EndCell.getAttribute("row"));
    let ec = parseInt(EndCell.getAttribute("column"));
    VisitedOrder.unshift([er, ec]);
    //to backtrack shortest path using ShortestPath array
    while (1) {
        let [row, col] = VisitedOrder[0];
        if (row == sr && col == sc) {
            break;
        }
        if (ShortestPath[row][col] == 'D') VisitedOrder.unshift([row + 1, col]);
        else if (ShortestPath[row][col] == 'T') VisitedOrder.unshift([row - 1, col]);
        else if (ShortestPath[row][col] == 'L') VisitedOrder.unshift([row, col - 1]);
        else if (ShortestPath[row][col] == 'R') VisitedOrder.unshift([row, col + 1]);
        else {
            console.log("Unexpected Value");
            break;
        }
    }
    //final path animating
    while (VisitedOrder.length != 0) {
        let [r, c] = VisitedOrder.shift();
        let cell = divArray[r][c];
        cell.classList.add("final");
        if (cell == EndCell) break;
        await delay(500);
    }

}

//dfs
async function DFS() {
    //if initial and end poso=itions are not selected
    if (StartCell == null || EndCell == null) {
        alert("please place both start and end positions");
        return;
    }


    //to highlight mode
    let previousBtn = document.getElementById(mode);
    previousBtn.classList.remove("btnStyle");
    let Btn = document.getElementById("dfs");
    Btn.classList.add("btnStyle");
    mode = "dfs";

    let rows = parseInt(document.getElementById('Rows').value);
    let cols = parseInt(document.getElementById('Columns').value);

    // calling funtion to restore visited states if previously an algorithm was explored
    restoreVisStates(rows, cols);

    //removing previous algorithm visited and final states
    for (var i = 0; i < rows; i++) {
        for (var j = 0; j < cols; j++) {
            divArray[i][j].classList.remove("visiting");
            divArray[i][j].classList.remove("final");
        }
    }
    //start and end cell's row and column positions
    let sr = parseInt(StartCell.getAttribute("row"));
    let sc = parseInt(StartCell.getAttribute("column"));
    let er = parseInt(EndCell.getAttribute("row"));
    let ec = parseInt(EndCell.getAttribute("column"));
    if (!runDFS(sr, sc, er, ec, rows, cols)) {
        let len= VisitedOrder.length;
        await AnimateGridDFS(0);
        displayResult("DFS", len, 0, "No");
        return;
    }
    console.log(VisitedOrder);
    console.log(ShortestPath);

    //calling animation
    let x= VisitedOrder.length;
    console.log(x);
    let y=dfsPath.length;
    await AnimateGridDFS(1);
    displayResult("DFS",x,y-1, "Yes");

    //DFS algorithm
    function runDFS(r, c, er, ec, rows, cols) {
        visited[r][c] = 1;
        VisitedOrder.push([r, c]);
        dfsPath.push([r, c]);
        if (r == er && c == ec) {
            return true;
        }
        //dfd exploring all four directions
        for (let i = 0; i < 4; i++) {
            let delrow = dr[i];
            let delcol = dc[i];
            let nr = r + delrow;
            let nc = c + delcol;
            if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc] && array[nr][nc] == 1) {
                if (runDFS(nr, nc, er, ec, rows, cols)) return true;
            }
        }
        dfsPath.pop();
        return false;
    }
}

    async function AnimateGridDFS(isFound) {
        await delay(2000);
        while (VisitedOrder.length != 0) {
            let [r, c] = VisitedOrder.shift();
            let cell = divArray[r][c];
            cell.classList.add("visiting");
            if (cell == EndCell) break;
            await delay(700);
        }
        if(!isFound) return;
        await delay(3000);
        await FinalpathDFS();
    }
    //Final path animating
    async function FinalpathDFS() {
        while (dfsPath.length != 0) {
            let [r, c] = dfsPath.shift();
            let cell = divArray[r][c];
            cell.classList.add("final");
            if (cell == EndCell) break;
            await delay(500);
        }

    }


    //displaying result
    function displayResult(algo, visLen, pathLen, isfound) {
        let ob=document.querySelector(".result");
        let res = document.createElement("div");
        ob.append(res);
        res.innerHTML = `
   Algorithm:${algo}<br>
   Nodes Visited:${visLen}<br>
   Path Found : ${isfound}<br>
   `
        if (algo == "BFS") {
            if (pathLen != 0) res.innerHTML += `Shortest Path Length:${pathLen}<br>`;
            else res.innerHTML += `Shortest Path Length:N/A<br>`;

        }
        else {
            if (pathLen != 0) res.innerHTML += `Path Length:${pathLen}<br>`;
            else res.innerHTML += `Path Length:N/A<br>`;
        }
    }

    //to clear start,end and obstacle positions
    function Clear() {
        if (mode !== "none") {
            //to highlight present mode
            let previousBtn = document.getElementById(mode);
            previousBtn.classList.remove("btnStyle");
            let Btn = document.getElementById("Clear");
            Btn.classList.add("btnStyle");
            mode = "Clear";
        }
        
        //TO REMOVE RESULT BOX IF PRESENT
        let parent=document.querySelector(".result");
        parent.replaceChildren();
        if (StartCell) {
            StartCell.classList.remove("start");
            StartCell.innerText = '';
            StartCell = null;
        }
        if (EndCell) {
            EndCell.classList.remove("end");
            EndCell.innerText = '';
            EndCell = null;
            console.log("endcell becoming null");
        }
        queue=[];
        let r = parseInt(document.getElementById('Rows').value);
        let c = parseInt(document.getElementById('Columns').value);



        for (let i = 0; i < r; i++) {
            for (let j = 0; j < c; j++) {
                divArray[i][j].classList.remove("visiting");
                divArray[i][j].classList.remove("final");
                if (array[i][j] == 0) {
                    divArray[i][j].classList.remove("obstacle");
                    array[i][j] = 1;
                }
            }
        }
    }

window.onload = Create();