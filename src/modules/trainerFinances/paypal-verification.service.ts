// trainer/finances/paypal-verification.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PayPalVerificationService {
  
  private baseUrl: string;
  private clientId: string;
  private clientSecret: string;

  constructor(private configService: ConfigService) {
    const mode = this.configService.get('PAYPAL_MODE', 'sandbox');
    this.baseUrl =
      mode === 'sandbox'
        ? 'https://api-m.sandbox.paypal.com'
        : 'https://api-m.paypal.com';
    
    // Récupérer les credentials avec valeurs par défaut pour éviter undefined
    this.clientId = this.configService.get<string>('PAYPAL_CLIENT_ID', '');
    this.clientSecret = this.configService.get<string>('PAYPAL_CLIENT_SECRET', '');

    // Vérifier que les credentials sont bien configurés
    if (!this.clientId || !this.clientSecret) {
     console.log('PayPal credentials not configured in environment variables');
    }
  }

  /**
   * Obtenir un access token PayPal
   */
  private async getAccessToken(): Promise<string> {
    try {
      const auth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');

      const response = await fetch(`${this.baseUrl}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${auth}`,
        },
        body: 'grant_type=client_credentials',
      });

      if (!response.ok) {
        throw new Error('Failed to get PayPal access token');
      }

      const data = await response.json();
      return data.access_token;
    } catch (error) {
     console.error('Error getting PayPal access token', error);
      throw error;
    }
  }

  /**
   * Vérifier si un email PayPal existe et est valide
   */
  async verifyEmail(email: string): Promise<{
    isValid: boolean;
    message: string;
  }> {
    try {
     console.log(`Verifying PayPal email: ${email}`);

      // Validation format email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return {
          isValid: false,
          message: 'Format email invalide',
        };
      }

      // Vérifier via l'API PayPal (sandbox OU production)
      const accessToken = await this.getAccessToken();
      return await this.validatePayoutRecipient(email, accessToken);
    } catch (error) {
      console.error('Error verifying PayPal email', error);
      return {
        isValid: false,
        message: 'Erreur lors de la vérification du compte PayPal',
      };
    }
  }

  /**
   * Valider un destinataire de payout via l'API PayPal
   */
  private async validatePayoutRecipient(
    email: string,
    accessToken: string
  ): Promise<{
    isValid: boolean;
    message: string;
  }> {
    try {
      const isSandbox = this.configService.get('PAYPAL_MODE') === 'sandbox';
      
      // En sandbox, vérifier que l'email correspond aux comptes test créés
      if (isSandbox) {
        console.log(`Sandbox mode: Checking against test accounts`);
        
        // Liste des emails de test valides (ceux que vous avez créés sur developer.paypal.com)
        const sandboxTestEmails = [  
          'trainer1@personal.example.com',
          'trainer2@personal.example.com'
        
        ];

        // Vérifier si l'email correspond à un compte test
        const isTestAccount = sandboxTestEmails.some(testEmail => 
          email.toLowerCase().includes(testEmail.toLowerCase())
        );

        if (!isTestAccount) {
          console.log("En mode sandbox, email not valid")
          return {
            isValid: false,
            message: 'En mode sandbox, utilisez un compte PayPal test (ex: formateur1@personal.example.com ou un compte sb-xxxxx@personal.example.com)',
          };
        }
      }

      // Créer une requête de payout de validation (fonctionne en sandbox ET production)
      const response = await fetch(`${this.baseUrl}/v1/payments/payouts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          sender_batch_header: {
            sender_batch_id: `verify_${Date.now()}`,
            email_subject: 'Vérification compte PayPal - Artisan Platform',
          },
          items: [
            {
              recipient_type: 'EMAIL',
              amount: {
                value: '0.01',
                currency: 'USD',
              },
              receiver: email,
              note: 'Test de vérification de compte',
              sender_item_id: `verify_item_${Date.now()}`,
            },
          ],
        }),
      });

      const data = await response.json();
      console.log("paypal data:",data)
      if (!response.ok) {
        console.log(`PayPal validation failed for ${email}:`, data);

        // Analyser les erreurs PayPal
        if (data.name === 'RECEIVER_UNREGISTERED') {
          return {
            isValid: false,
            message: isSandbox 
              ? "Ce compte PayPal test n'existe pas. Créez-le sur developer.paypal.com"
              : "Ce compte PayPal n'existe pas ou n'est pas confirmé",
          };
        }

        if (data.name === 'INVALID_RECEIVER' || data.name === 'VALIDATION_ERROR') {
          return {
            isValid: false,
            message: 'Adresse email PayPal invalide',
          };
        }

        if (data.name === 'PERMISSION_DENIED' || data.name === 'AUTHORIZATION_ERROR') {
          return {
            isValid: false,
            message: 'Vérifiez que votre application PayPal a les permissions Payouts activées',
          };
        }

        return {
          isValid: false,
          message: `Erreur PayPal: ${data.message || 'Impossible de vérifier ce compte'}`,
        };
      }

     console.log(`PayPal email ${email} verified successfully`);

      return {
        isValid: true,
        message: isSandbox 
          ? 'Compte PayPal test vérifié avec succès'
          : 'Compte PayPal vérifié avec succès',
      };
    } catch (error) {
      console.log('Error validating payout recipient', error);
      return {
        isValid: false,
        message: 'Erreur lors de la vérification. Veuillez réessayer.',
      };
    }
  }
}