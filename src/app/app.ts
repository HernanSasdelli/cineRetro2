import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Layout } from './compartidos/layout/layout';

@Component({
  imports: [RouterOutlet, Layout],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {

}
