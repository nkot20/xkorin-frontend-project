import { Component, OnInit, AfterViewInit, ElementRef, ViewChild, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

// Register Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'project',
  templateUrl: './project.component.html',
  styleUrls: ['./project.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule
  ]
})
export class ProjectComponent implements OnInit, AfterViewInit, OnDestroy {
  // Reference to get the canvas
  @ViewChild('chartCanvas') chartCanvas: ElementRef;
  
  // Chart
  private chart: Chart;
  
  constructor() {}

  ngOnInit(): void {
    // No service call, just component initialization
  }

  ngAfterViewInit(): void {
    // Chart initialization
    setTimeout(() => {
      this.initChart();
    }, 50);
  }

  // Method to initialize the chart with static data
  initChart(): void {
    // Static data for the chart - months of the year
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    
    // Data for different lines based on the image
    const purpleValues = [10, 10, 10, 15, 25, 15, 40, 45, 40, 40, 90, 95]; // Purple line (starts low, ends high)
    const greenValues = [10, 20, 25, 30, 30, 40, 35, 85, 80, 75, 70, 72];  // Green line (rises in the middle)
    const blueValues = [10, 30, 60, 30, 60, 30, 75, 30, 75, 50, 55, 75];   // Blue line (zigzag)
    const redValues = [5, 5, 12, 8, 15, 10, 20, 25, 20, 25, 35, 30];       // Red line (Min, lower values)
    
    // Exact colors as in the image
    const purpleColor = '#d946ef';  // Lighter purple color
    const greenColor = '#10b981';   // Green similar to the one in the image
    const blueColor = '#4f46e5';    // Darker blue
    const redColor = '#ef4444';     // Red for the Min line
    
    // Create the chart
    const ctx = document.getElementById('chartCanvas') as HTMLCanvasElement;
    if (!ctx) {
      
      return;
    }
    
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Moi',
            data: purpleValues,
            borderColor: purpleColor,
            backgroundColor: 'rgba(217, 70, 239, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: purpleColor,
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone'
          },
          {
            label: 'Max',
            data: greenValues,
            borderColor: greenColor,
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: greenColor,
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone'
          },
          {
            label: 'Min',
            data: redValues,
            borderColor: redColor,
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: redColor,
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone',
            order: 4
          },
          {
            label: 'Communauté',
            data: blueValues,
            borderColor: blueColor,
            backgroundColor: 'rgba(79, 70, 229, 0.1)',
            borderWidth: 3,
            tension: 0.4,
            pointRadius: 3,
            pointBorderColor: blueColor,
            pointBackgroundColor: '#fff',
            fill: false,
            cubicInterpolationMode: 'monotone'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'nearest',
          intersect: false
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 10,
              color: '#9ca3af'
            },
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#9ca3af'
            }
          }
        },
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              usePointStyle: true,
              padding: 15,
              color: '#4b5563',
              font: {
                family: "'Inter', sans-serif",
                size: 12
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#111827',
            bodyColor: '#4b5563',
            borderColor: 'rgba(0, 0, 0, 0.1)',
            borderWidth: 1,
            cornerRadius: 8,
            padding: 10,
            displayColors: true,
            usePointStyle: true
          }
        },
        animation: {
          duration: 1000
        }
      } as ChartConfiguration['options']
    });
  }

  ngOnDestroy(): void {
    // Clean up the chart
    if (this.chart) {
      this.chart.destroy();
    }
  }
}