import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { IncidentRequest } from '../../models/incident.model';

@Component({
  selector: 'app-incident-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './incident-form.component.html',
  styleUrl: './incident-form.component.scss'
})
export class IncidentFormComponent {
  @Output() analyze = new EventEmitter<IncidentRequest>();
  @Input() isLoading = false;

  form: FormGroup;
  products = [
    'Actions & Recommendations',
    'Water Quality',
  ];

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      product: ['', Validators.required],
      description: ['', Validators.required],
      pastedLogs: ['']
    });
  }

  onAnalyze(): void {
    if (this.form.valid) {
      const request: IncidentRequest = {
        product: this.form.get('product')?.value,
        description: this.form.get('description')?.value,
        logs: this.form.get('pastedLogs')?.value
      };
      this.analyze.emit(request);
    }
  }

  get canAnalyze(): boolean {
    return (this.form.get('product')?.valid ?? false) &&
           (this.form.get('description')?.valid ?? false) &&
           !this.isLoading;
  }
}
