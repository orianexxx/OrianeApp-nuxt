import type { H3Event } from 'h3';
import { appDbClient }  from '~/server/database/client';

export default defineEventHandler(async (event: H3Event) => {
  try {
    const userId = event.context.auth.user.id;

    // Get the organization_id from the user's profile
    const profile = await appDbClient.findOne('profiles', { id: userId });
    if (!profile?.organization_id) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Organization not found',
      });
    }

    // Get the credit balance
    const balance = await appDbClient.findOne('credit_balances', {
      organization_id: profile.organization_id,
    });

    return {
      success: true,
      data: {
        balance: balance?.balance || 0,
        updated_at: balance?.updated_at,
      },
    };
  } catch (error) {
    console.error('Error fetching credit balance:', error);

    if (error instanceof Error) {
      const apiError = error as { statusCode?: number };
      throw createError({
        statusCode: apiError.statusCode || 500,
        statusMessage: error.message,
      });
    }
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error',
    });
  }
});
