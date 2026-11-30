import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormGroupDirective } from '@angular/forms';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { DishesService } from '../../core/services/dishes';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [MatTabsModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.scss'
})
export class AdminComponent implements OnInit {
  private fb = inject(FormBuilder);
  private dishesService = inject(DishesService);
  private messageTimeout?: ReturnType<typeof setTimeout>;

  customers = signal<any[]>([]);
  dishForm!: FormGroup;
  selectedFile: File | null = null;
  successMessage = signal<string>('');

  ngOnInit() {
    this.loadCustomers();

    this.dishForm = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
      price: [null, [Validators.required, Validators.min(1)]]
    });
  }

  loadCustomers() {
    this.dishesService.getCustomers().subscribe({
      next: (data) => this.customers.set(data),
      error: (err) => console.error('Failed to load customers', err)
    });
  }

  // Перехватываем файл при выборе пользователем
  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.selectedFile = file;
    }
  }

  onSubmitDish(formDirective: FormGroupDirective) {
    if (this.dishForm.valid && this.selectedFile) {
      const formData = new FormData();
      formData.append('name', this.dishForm.get('name')?.value);
      formData.append('description', this.dishForm.get('description')?.value);
      formData.append('price', this.dishForm.get('price')?.value);
      formData.append('image', this.selectedFile);

      this.dishesService.addDish(formData).subscribe({
        next: () => {
          this.successMessage.set('Dish successfully added!');

          if (this.messageTimeout) {
            clearTimeout(this.messageTimeout);
          }

          // Запускаем новый таймер на 3 секунды (3000 мс)
          this.messageTimeout = setTimeout(() => {
            this.successMessage.set('');
          }, 500);

          // Полностью сбрасываем и значения, и состояние валидации Angular Material
          formDirective.resetForm();
          this.selectedFile = null;


        },
        error: (err) => console.error('Error adding dish', err)
      });
    }
  }
}
