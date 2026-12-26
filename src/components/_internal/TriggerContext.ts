import { context } from "nsh";

export interface TriggerActionContextValue {
  onTriggerPress?: () => void;
}

export const TriggerActionContext = context<TriggerActionContextValue>({});
