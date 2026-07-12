import { Injectable } from '@angular/core';
import { SudokuGrid } from '../models/sudoku-grid.model';
import { SudokuCell } from '../models/sudoku-cell.model';

@Injectable({ providedIn: 'root' })
export class GameService {

  constructor() {
  }

  private createEmptyGrid(): number[][] {
    return Array.from({ length: 9 }, () => Array(9).fill(0));
  }


  private isValid(grid: number[][], row: number, col: number, number: number): boolean {
    for (let i = 0; i < 9; i++) {
      if (grid[row][i] === number || grid[i][col] === number) return false;
      let boxRow = 3 * Math.floor(row / 3) + Math.floor(i / 3);
      let boxCol = 3 * Math.floor(col / 3) + i % 3;
      if (grid[boxRow][boxCol] === number) return false;
    }
    return true;
  }

  private fillGrid(grid: number[][]): boolean {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === 0) {
          let numbers = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - 0.5);
          for (let number of numbers) {
            if (this.isValid(grid, row, col, number)) {
              grid[row][col] = number;
              if (this.fillGrid(grid))
                return true;
              grid[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  private solveGrid(grid: number[][]) {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (this.isValid(grid, row, col, num)) {
              grid[row][col] = num;
              if (this.solveGrid(grid)) return true;
              grid[row][col] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  private makePuzzle(grid: number[][], clues = 30): number[][] {
    let attempts = 81 - clues;
    while (attempts > 0) {
      let row = Math.floor(Math.random() * 9);
      let col = Math.floor(Math.random() * 9);
      if (grid[row][col] !== 0) {
        let backup = grid[row][col];
        grid[row][col] = 0;

        let gridCopy = grid.map(rowArr => rowArr.slice());
        if (!this.uniqueSolution(gridCopy)) {
          grid[row][col] = backup; // Restore if not unique
        } else {
          attempts--;
        }
      }
    }
    return grid;
  }

  private uniqueSolution(grid: number[][]): boolean {
    let count = 0;
    const solve = (row = 0, col = 0) => {
      if (row === 9) { count++; return; }
      if (grid[row][col] !== 0) {
        if (col === 8) solve(row + 1, 0);
        else solve(row, col + 1);
      } else {
        for (let num = 1; num <= 9; num++) {
          if (this.isValid(grid, row, col, num)) {
            grid[row][col] = num;
            if (col === 8) solve(row + 1, 0);
            else solve(row, col + 1);
            grid[row][col] = 0;
            if (count > 1) return;
          }
        }
      }
    };

    solve();
    return count === 1;
  }

  public generateSudokuGrid(clues: number = 30): SudokuGrid {
    // let solution: number[][] = this.createEmptyGrid();
    // this.fillGrid(solution);
    let solution: number[][] = [
      [8, 3, 1, 4, 9, 2, 5, 7, 6],
      [4, 9, 6, 3, 5, 7, 8, 2, 1],
      [7, 2, 5, 1, 6, 8, 3, 9, 4],
      [3, 7, 8, 5, 2, 4, 1, 6, 9],
      [1, 6, 2, 9, 8, 3, 4, 5, 7],
      [9, 5, 4, 7, 1, 6, 2, 3, 8],
      [5, 1, 7, 8, 3, 9, 6, 4, 2],
      [2, 4, 3, 6, 7, 1, 9, 8, 5],
      [6, 8, 9, 2, 4, 5, 7, 1, 3],
    ];

    // TODO: remove log
    console.log('solution: \n', solution.map(row => row.join(' ')).join('\n'));

    // let puzzle = solution.map(rowArr => rowArr.slice());
    // this.makePuzzle(puzzle, clues);

    let puzzle: number[][] = [
      [8, 0, 0, 0, 0, 2, 0, 0, 6],
      [0, 9, 0, 3, 5, 7, 0, 0, 0],
      [0, 2, 0, 0, 0, 8, 0, 0, 4],
      [0, 7, 0, 0, 0, 0, 1, 0, 0],
      [0, 0, 0, 0, 8, 0, 0, 5, 0],
      [9, 0, 4, 0, 1, 0, 0, 3, 8],
      [0, 0, 7, 0, 3, 0, 6, 4, 0],
      [2, 0, 3, 0, 0, 1, 0, 0, 0],
      [6, 0, 0, 2, 4, 0, 7, 0, 0],
    ];

    let sudokuRows: SudokuCell[][] = [];
    for (let y = 0; y < 9; y++) {
      let row: SudokuCell[] = [];
      for (let x = 0; x < 9; x++) {
        row.push({
          notes: [],
          correctValue: solution[y][x],
          value: puzzle[y][x],
          readonly: puzzle[y][x] > 0,
        })
      }
      sudokuRows.push(row);
    }

    return { sudokuCells: sudokuRows };
  }
}
