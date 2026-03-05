import type { backendInterface } from "../backend.d";
import { useActor } from "./useActor";

export function useBackend(): {
  actor: backendInterface | null;
  isFetching: boolean;
} {
  const { actor, isFetching } = useActor();
  return { actor: actor as backendInterface | null, isFetching };
}
