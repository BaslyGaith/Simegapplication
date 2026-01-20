import { Component, OnInit } from '@angular/core';
import { NgxEchartsDirective, provideEcharts } from 'ngx-echarts';
import { EChartsOption } from 'echarts';
import { PresenceService } from "../../../Services/presence.service";
import { Utilisateur } from "../../../Models/utilisateur";
import { JsonPipe } from "@angular/common";
import { StaticsService } from "../../../Services/statics.service";
import { MatIconModule } from '@angular/material/icon';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TokenStorageService } from '../../../Services/token.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [NgxEchartsDirective, MatIconModule, CommonModule],
  providers: [provideEcharts()],
  templateUrl: './statistics.component.html',
  styleUrl: './statistics.component.css',
})
export class StatisticsComponent implements OnInit {
  listUsers: any[] = [];
  optionzaineb: EChartsOption = {};
  powerBiUrl: SafeResourceUrl | null = null;
  canAccess: boolean = false;

  constructor(
    private presenceService: PresenceService,
    private staticsService: StaticsService,
    private sanitizer: DomSanitizer,
    private tokenService: TokenStorageService,
    private router: Router
  ) { }

  ngOnInit(): void {
    const role = this.tokenService.getRole();
    this.canAccess = role === 'ADMINISTRATEUR' || role === 'DIRECTOR' || role === 'RH';

    if (!this.canAccess) {
      this.router.navigate(['/Dashboard/home']);
      return;
    }

    // Initialize Power BI URL (Replace with your actual Power BI embed link)
    // Example: https://app.powerbi.com/view?r=YOUR_REPORT_ID
    const rawUrl = 'https://app.powerbi.com/groups/me/reports/c7deac69-20b9-4667-a596-1e2234cd7e47/4c9b42157e64bdbfd0c9?experience=power-bi'; // Updated URL
    this.powerBiUrl = this.sanitizer.bypassSecurityTrustResourceUrl(rawUrl);

    this.reloadData();
    this.staticsService.statistics$.subscribe(data => {
      this.updateChart(data);
    });
  }

  reloadData() {
    this.presenceService.getPresenceByUser().subscribe((res: any[]) => {
      this.listUsers = res;
    });
    // Trigger a refresh of statistics if the service supports it, 
    // otherwise the subscription above handles stream updates.
  }
  // Data for charts
  dataCircle = [
    { value: 1048, name: 'Search Engine' },
    { value: 735, name: 'Direct' },
    { value: 580, name: 'Email' },
    { value: 484, name: 'Union Ads' },
    { value: 300, name: 'Video Ads' },
  ];


  dataCandlesHorizontale = ['PENDING', 'APPROVED', 'REJECTED'];
  dataCandles = [120, 200, 150, 80, 70, 110, 130];

  // Charts Configurations
  option: EChartsOption = {
    tooltip: {
      trigger: 'item',
    },
    legend: {
      top: '5%',
      left: 'center',
    },
    series: [
      {
        name: 'Access From',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        padAngle: 5,
        itemStyle: {
          borderRadius: 10,
        },
        label: {
          show: false,
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 40,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: this.dataCircle,
      },
    ],
  };

  option2: EChartsOption = {
    xAxis: {
      type: 'category',
      data: this.dataCandlesHorizontale,
    },
    yAxis: {
      type: 'value',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#283b56',
        },
      },
    },
    toolbox: {
      show: true,
      feature: {
        dataView: { readOnly: false },
        restore: {},
        saveAsImage: {},
      },
    },
    series: [
      {
        data: this.dataCandles,
        type: 'bar',
      },
    ],
  };

  updateChart(data: { pleasedCount: number; unpleasedCount: number }) {
    this.optionzaineb = {
      xAxis: {
        type: 'category',
        data: ['Pleased', 'Unpleased']
      },
      yAxis: {
        type: 'value'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
          label: {
            backgroundColor: '#283b56',
          },
        },
      },
      toolbox: {
        show: true,
        feature: {
          dataView: { readOnly: false },
          restore: {},
          saveAsImage: {},
        },
      },
      series: [
        {
          type: 'bar',
          data: [data.pleasedCount, data.unpleasedCount],
          itemStyle: {
            color: function (params) {
              return params.dataIndex === 0 ? '#5470C6' : '#EE6666';
            }
          }
        }
      ]
    };

  }


}
