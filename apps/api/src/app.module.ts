import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { validateEnvironment } from './config/env.validation.js';
import { DatabaseModule } from './infrastructure/database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { ReceptionModule } from './reception/reception.module.js';
import { DoctorModule } from './doctor/doctor.module.js';
import { WarehouseModule } from './warehouse/warehouse.module.js';
import { AccountingModule } from './accounting/accounting.module.js';
import { PersonnelModule } from './personnel/personnel.module.js';
import { ReportsModule } from './reports/reports.module.js';
import { AiAssistantModule } from './ai-assistant/ai-assistant.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../../.env', '.env.momo', '.env'],
      validate: validateEnvironment,
    }),
    DatabaseModule,
    AuthModule,
    PaymentsModule,
    ReceptionModule,
    DoctorModule,
    WarehouseModule,
    AccountingModule,
    PersonnelModule,
    ReportsModule,
    AiAssistantModule,
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
