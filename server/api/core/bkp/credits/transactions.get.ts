import type { H3Event }        from 'h3';
import { appDbClient }         from '~/server/database/client';
import countCreditTransactions from '~/server/database/functions/credits/countCreditTransactions';
import getCreditTransactions   from '~/server/database/functions/credits/getCreditTransactions';

interface ApiError extends Error {
  statusCode?: number;
}

export default defineEventHandler(async (event: H3Event) => {
  try {
    const userId = event.context.auth.user.id;

    // Get the organization_id from the user's profile
    const profile = await appDbClient.findOne('users', { id: userId });
    if (!profile?.organization_id) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Organization not found',
      });
    }

    // Get query parameters
    const query = getQuery(event);
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await appDbClient.raw<{ count: number }>(
      countCreditTransactions,
      [profile.organization_id],
    );
    const total = Number(countResult[0]?.count || 0);

    // Get transactions with pagination
    const transactions = await appDbClient.raw(
      getCreditTransactions,
      [profile.organization_id, limit, offset],
    );

    return {
      success: true,
      data: {
        transactions,
        pagination: {
          total,
          page,
          limit,
          total_pages: Math.ceil(total / limit),
        },
      },
    };
  } catch (error) {
    console.error('Error fetching credit transactions:', error);

    if (error instanceof Error) {
      const apiError = error as ApiError;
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
