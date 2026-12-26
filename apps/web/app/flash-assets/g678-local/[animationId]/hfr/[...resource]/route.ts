import {respondToHfrAsset} from '@/lib/hfr-local-asset-handler.server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const GET = respondToHfrAsset;
export const HEAD = respondToHfrAsset;
