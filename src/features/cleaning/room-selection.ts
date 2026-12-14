import { Observable } from "@/lib/observable";

/** The areas that "Start cleaning" cleans, none for the whole house. */
class RoomSelection extends Observable<readonly string[]> {
  constructor() {
    super([]);
  }

  choose(areaId: string, chosen: boolean) {
    const others = this.read().filter((id) => id !== areaId);
    this.publish(chosen ? [...others, areaId] : others);
  }
}

export const roomSelection = new RoomSelection();
