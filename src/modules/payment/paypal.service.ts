import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as paypal from '@paypal/checkout-server-sdk';

@Injectable()
export class PayPalService {
  private client: paypal.core.PayPalHttpClient;
  private readonly logger = new Logger(PayPalService.name);

  constructor(private configService: ConfigService) {
    this.initializeClient();
  }

  private initializeClient() {
    const clientId = this.configService.get('PAYPAL_CLIENT_ID');
    const clientSecret = this.configService.get('PAYPAL_CLIENT_SECRET');
    const mode = this.configService.get('PAYPAL_MODE', 'sandbox');

    let environment;
    if (mode === 'sandbox') {
      environment = new paypal.core.SandboxEnvironment(clientId, clientSecret);
    } else {
      environment = new paypal.core.LiveEnvironment(clientId, clientSecret);
    }

    this.client = new paypal.core.PayPalHttpClient(environment);
    this.logger.log(`PayPal client initialized in ${mode} mode`);
  }

  async createOrder(amount: number, currency = 'USD', description: string) {
    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer('return=representation');
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: {
            currency_code: currency,
            value: amount.toFixed(2),
          },
          description: description,
        },
      ],
      application_context: {
        return_url: this.configService.get('PAYPAL_SUCCESS_URL'),
        cancel_url: this.configService.get('PAYPAL_CANCEL_URL'),
        brand_name: 'Artisan Platform',
        landing_page: 'BILLING',
        user_action: 'PAY_NOW',
      },
    });

    try {
      const response = await this.client.execute(request);
      this.logger.log(`Order created: ${response.result.id}`);
      return response.result;
    } catch (error) {
      this.logger.error('Error creating PayPal order', error);
      throw error;
    }
  }

  async captureOrder(orderId: string) {
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    try {
      const response = await this.client.execute(request);
      this.logger.log(`Order captured: ${orderId}`);
      return response.result;
    } catch (error) {
      this.logger.error('Error capturing PayPal order', error);
      throw error;
    }
  }

  async getOrderDetails(orderId: string) {
    const request = new paypal.orders.OrdersGetRequest(orderId);

    try {
      const response = await this.client.execute(request);
      return response.result;
    } catch (error) {
      this.logger.error('Error getting order details', error);
      throw error;
    }
  }

  async createPayout(items: Array<{ email: string; amount: number; note: string }>) {
    const batchId = `BATCH-${Date.now()}`;
    
    const requestBody = {
      sender_batch_header: {
        sender_batch_id: batchId,
        email_subject: 'Vous avez reçu un paiement de Artisan Platform',
        email_message: 'Vos gains ont été transférés sur votre compte PayPal.',
      },
      items: items.map((item, index) => ({
        recipient_type: 'EMAIL',
        amount: {
          value: item.amount.toFixed(2),
          currency: 'USD',
        },
        receiver: item.email,
        note: item.note,
        sender_item_id: `${batchId}-${index}`,
      })),
    };

    try {
      // Note: Pour les payouts, vous devez utiliser l'API REST directement
      const response = await this.executePayoutRequest(requestBody);
      this.logger.log(`Payout created: ${response.batch_header.payout_batch_id}`);
      return response;
    } catch (error) {
      this.logger.error('Error creating payout', error);
      throw error;
    }
  }

  private async executePayoutRequest(requestBody: any) {
    const accessToken = await this.getAccessToken();
    const baseUrl = this.configService.get('PAYPAL_MODE') === 'sandbox'
      ? 'https://api-m.sandbox.paypal.com'
      : 'https://api-m.paypal.com';

    const response = await fetch(`${baseUrl}/v1/payments/payouts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`PayPal Payout Error: ${JSON.stringify(error)}`);
    }

    return response.json();
  }

  private async getAccessToken(): Promise<string> {
    const clientId = this.configService.get('PAYPAL_CLIENT_ID');
    const clientSecret = this.configService.get('PAYPAL_CLIENT_SECRET');
    const baseUrl = this.configService.get('PAYPAL_MODE') === 'sandbox'
      ? 'https://api-m.sandbox.paypal.com'
      : 'https://api-m.paypal.com';

    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${auth}`,
      },
      body: 'grant_type=client_credentials',
    });

    const data = await response.json();
    return data.access_token;
  }
}

