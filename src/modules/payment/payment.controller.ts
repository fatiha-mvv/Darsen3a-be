import { Controller, Post, Get, Body, Param, Query, UseGuards } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PayoutService } from './payout.service';
import { CreatePaymentDto } from './dto/create-payment.dto';

@Controller('payment')
export class PaymentController {
  constructor(
    private paymentService: PaymentService,
    private payoutService: PayoutService,
  ) {}

  @Post('initiate')
  async initiatePayment(@Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentService.initiatePayment(createPaymentDto);
  }

  @Post('capture/:orderId')
  async capturePayment(@Param('orderId') orderId: string) {
    return this.paymentService.capturePayment(orderId);
  }

  @Post('cancel/:orderId')
  async cancelPayment(@Param('orderId') orderId: string) {
    return this.paymentService.cancelPayment(orderId);
  }

  @Get('pending-earnings')
  async getPendingEarnings() {
    return this.payoutService.getPendingEarningsByFormateur();
  }

  @Post('payout/process')
  async processPayout(@Body() body: { formateurIds?: number[] }) {
    return this.payoutService.processPayout(body.formateurIds);
  }

  @Get('payout/history')
  async getPayoutHistory(@Query('formateurId') formateurId?: string) {
    const id = formateurId ? parseInt(formateurId) : undefined;
    return this.payoutService.getPayoutHistory(id);
  }
}