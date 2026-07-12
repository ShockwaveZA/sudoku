import {Component, HostListener, OnInit, TemplateRef, ViewChild} from '@angular/core';
// import {AnimationBuilder} from ''
import {GameService} from './core/services/game.service';
import {SudokuGrid} from './core/models/sudoku-grid.model';
import {NgTemplateOutlet} from '@angular/common';
import {SudokuCell} from './core/models/sudoku-cell.model';

@Component({
  selector: 'app-root',
  imports: [
    NgTemplateOutlet
  ],
  styleUrls: ['./app.scss'],
  templateUrl: './app.html',
  styles: [''],
})
export class App implements OnInit {

  protected title = 'sudoku';
  protected sudokuGrid!: SudokuGrid;
  protected x: number = 0;
  protected y: number = 0;
  protected noteMode: boolean = false;

  @ViewChild('readonlyCell')
  readonlyTemplate: TemplateRef<any> | undefined;

  @ViewChild('inputCell')
  inputTemplate: TemplateRef<any> | undefined;

  @ViewChild('noteCell')
  noteTemplate: TemplateRef<any> | undefined;

  constructor(private gameService: GameService) {

  }

  ngOnInit(): void {
      this.sudokuGrid = this.gameService.generateSudokuGrid();
    }

  getTemplate(cell: SudokuCell): TemplateRef<any> | undefined {
    if (cell.readonly) {
      return this.readonlyTemplate;
    }
    if (cell.value === 0 && cell.notes.length) {
      return this.noteTemplate;
    }
    return this.inputTemplate
  }

  getClasses(y: number, x: number): string {
    let borderClasses: string[] = this.getBorderClasses(y, x);
    let hoverClasses: string[] = this.getHoverClasses(y, x);

    return [...borderClasses, ...hoverClasses].join(' ');
  }

  getBorderClasses(y: number, x: number): string[] {
    let classes: string[] = [];
    if (y == 2 || y == 5) {
      classes.push('solid-bottom')
    }
    if (x == 2 || x == 5) {
      classes.push('solid-right')
    }
    return classes;
  }

  getHoverClasses(y: number, x: number): string[] {
    if (y == this.y && x == this.x) {
      return ['primary-hover']
    }
    if (y == this.y || x == this.x || this.isInSameCellAsCursor(y, x)) {
      return ['secondary-hover']
    }
    if (this.sudokuGrid?.sudokuCells[y][x].value > 0
        && this.sudokuGrid?.sudokuCells[y][x].value === this.sudokuGrid?.sudokuCells[this.y][this.x].value) {
      return ['value-hover'];
    }

    return [];
  }

  isInSameCellAsCursor(y: number, x: number): boolean {
    return (Math.floor(y / 3) === Math.floor(this.y / 3) && Math.floor(x / 3) === Math.floor(this.x / 3));
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case 'ArrowUp': if (this.y > 0) this.setCursor(this.y - 1, this.x); break;
      case 'ArrowDown': if (this.y < 8) this.setCursor(this.y + 1, this.x); break;
      case 'ArrowLeft': if (this.x > 0) this.setCursor(this.y, this.x - 1); break;
      case 'ArrowRight': if (this.x < 8) this.setCursor(this.y, this.x + 1); break;

      case '0':
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9': this.inputNumber(+event.key); break;
    }
  }

  setCursor(y: number, x: number): void {
    this.y = y;
    this.x = x;
  }

  inputNumber(value: number): void {
    const cell: SudokuCell = this.sudokuGrid.sudokuCells[this.y][this.x];
    if (cell.readonly) {
      return;
    }
    if (this.noteMode) {
      if (cell.notes.includes(value)) {
        cell.notes = cell.notes.filter(v => v !== value);
      } else {
        cell.notes.push(value);
      }
      return;
    }
    if (cell.value === cell.correctValue) {
      const [y, x] = this.findFirstValue(value);
      if (y > -1 && x > -1) {
        this.setCursor(y, x);
      }
      return;
    }
    cell.value = value;
  }

  findFirstValue(value: number): number[] {
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 9; x++) {
        if (this.sudokuGrid.sudokuCells[y][x].value === value) {
          return [y, x];
        }
      }
    }
    return [-1, -1];
  }
}
