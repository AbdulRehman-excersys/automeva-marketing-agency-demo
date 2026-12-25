import { toDateKey } from "@/lib/date";

/** Today as a local date key. Only used by client-rendered screens. */
export const useToday = () => toDateKey(new Date());
