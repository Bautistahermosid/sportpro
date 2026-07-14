import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TeamsModule } from './teams/teams.module';
import { ClubsModule } from './clubs/clubs.module';
import { AthletesModule } from './athletes/athletes.module';
import { BiometricsModule } from './biometrics/biometrics.module';
import { MedicalHistoryModule } from './medical-history/medical-history.module';
import { CalendarEventsModule } from './calendar-events/calendar-events.module';
import { MatchesModule } from './matches/matches.module';
import { PassMapModule } from './pass-map/pass-map.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      ...(process.env.DATABASE_URL
          ? { url: process.env.DATABASE_URL }
          : {
              host: process.env.DATABASE_HOST || 'localhost',
              port: parseInt(process.env.DATABASE_PORT || '5432'),
              username: process.env.DATABASE_USERNAME || 'postgres',
              password: process.env.DATABASE_PASSWORD || 'password',
              database: process.env.DATABASE_NAME || 'sports_analysis',
            }),
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'production',
      ssl: process.env.DATABASE_URL ? { rejectUnauthorized: false } : false,
      connectTimeoutMS: 30000,
      retryAttempts: 3,
      extra: {
        connectionTimeoutMillis: 30000,
        statement_timeout: 30000,
        query_timeout: 30000,
      },
    }),
    AuthModule,
    UsersModule,
    TeamsModule,
    ClubsModule,
    AthletesModule,
    BiometricsModule,
    MedicalHistoryModule,
    CalendarEventsModule,
    MatchesModule,
    PassMapModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
