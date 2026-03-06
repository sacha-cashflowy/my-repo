import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
  return {
    checkoutStatus: url.searchParams.get('checkout')
  };
};
