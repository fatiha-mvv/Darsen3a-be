import { Controller, Get, Post, Put, Body, Param, Query } from '@nestjs/common';
import { TrainerFinancesService } from './finances.service';

@Controller('trainer/finances')
export class TrainerFinancesController {
  constructor(private financesService: TrainerFinancesService) {}

  // GET /trainer/finances/stats/:formateurId
  @Get('stats/:formateurId')
  async getFinancialStats(@Param('formateurId') formateurId: string) {
    return this.financesService.getFinancialStats(parseInt(formateurId));
  }

  // GET /trainer/finances/recent-transactions/:formateurId
  @Get('recent-transactions/:formateurId')
  async getRecentTransactions(@Param('formateurId') formateurId: string) {
    return this.financesService.getRecentTransactions(parseInt(formateurId), 5);
  }

  // GET /trainer/finances/pending-earnings/:formateurId
  @Get('pending-earnings/:formateurId')
  async getPendingEarnings(@Param('formateurId') formateurId: string) {
    return this.financesService.getPendingEarnings(parseInt(formateurId));
  }

  // GET /trainer/finances/payout-details/:payoutId
  @Get('payout-details/:payoutId')
  async getPayoutDetails(@Param('payoutId') payoutId: string) {
    return this.financesService.getPayoutDetails(parseInt(payoutId));
  }

  // GET /trainer/finances/payout-account/:formateurId
  @Get('payout-account/:formateurId')
  async getPayoutAccount(@Param('formateurId') formateurId: string) {
    return this.financesService.getPayoutAccount(parseInt(formateurId));
  }

  // POST /trainer/finances/payout-account
  @Post('payout-account')
  async createPayoutAccount(
    @Body() body: { formateurId: number; identifier: string; type: string }
  ) {
    return this.financesService.createPayoutAccount(
      body.formateurId,
      body.identifier,
      body.type
    );
  }

  // PUT /trainer/finances/payout-account/:formateurId
  @Put('payout-account/:formateurId')
  async updatePayoutAccount(
    @Param('formateurId') formateurId: string,
    @Body() body: { identifier: string; type: string }
  ) {
    return this.financesService.updatePayoutAccount(
      parseInt(formateurId),
      body.identifier,
      body.type
    );
  }

   // POST /trainer/finances/verify-payout-account/:formateurId
  @Post('verify-payout-account/:formateurId')
  async verifyPayoutAccount(@Param('formateurId') formateurId: string) {
    return this.financesService.verifyPayoutAccount(parseInt(formateurId));
  }
}


