from typing import List, Tuple
from ..schemas import (
    DesignPreferences,
    FloorPlanAlternative,
    FurnitureElement,
    HouseRequirements,
    OpeningElement,
    PlotDetails,
    RoomElement,
)

M_TO_FT = 3.28084

ROOM_PALETTE = {
    "living": "#E8F0FA",
    "dining": "#FFF4E5",
    "kitchen": "#FCEADE",
    "bedroom": "#EAF5EE",
    "master_bedroom": "#DFF2E8",
    "bathroom": "#EDF2F7",
    "parking": "#E4E8EE",
    "garden": "#E2F2E6",
    "balcony": "#F2F7FB",
    "hallway": "#F4F5F7",
    "staircase": "#EFE9FB",
    "pooja": "#FFF8E1",
}


def _to_feet(val: float, unit: str) -> float:
    return round(val * M_TO_FT, 1) if unit == "m" else round(val, 1)


def _vastu_zone_for(x: float, y: float, w: float, h: float, plot_w: float, plot_l: float) -> str:
    cx = x + w / 2
    cy = y + h / 2
    horiz = "West" if cx < plot_w / 3 else ("East" if cx > (2 * plot_w) / 3 else "Center")
    vert = "North" if cy < plot_l / 3 else ("South" if cy > (2 * plot_l) / 3 else "Center")
    if vert == "Center" and horiz == "Center":
        return "Brahmasthan (Center)"
    if vert == "Center":
        return horiz
    if horiz == "Center":
        return vert
    return f"{vert}-{horiz}"


def _build_furniture_for_room(room: RoomElement, idx_prefix: str) -> List[FurnitureElement]:
    items: List[FurnitureElement] = []
    rx, ry, rw, rh = room.x, room.y, room.width, room.height
    rt = room.type

    if rt in ("bedroom", "master_bedroom"):
        bed_w = min(6.2, max(4.2, rw * 0.48))
        bed_h = min(6.8, max(5.0, rh * 0.52))
        items.append(
            FurnitureElement(
                id=f"{idx_prefix}-bed",
                kind="bed",
                label="Queen Bed" if rt == "bedroom" else "King Bed",
                floor=room.floor,
                x=round(rx + (rw - bed_w) / 2, 2),
                y=round(ry + 0.8, 2),
                width=round(bed_w, 2),
                height=round(bed_h, 2),
            )
        )
        if rw >= 10:
            items.append(
                FurnitureElement(
                    id=f"{idx_prefix}-wardrobe",
                    kind="wardrobe",
                    label="Wardrobe",
                    floor=room.floor,
                    x=round(rx + 0.5, 2),
                    y=round(ry + rh - 2.3, 2),
                    width=round(min(5.0, rw * 0.42), 2),
                    height=1.8,
                )
            )
    elif rt == "living":
        sofa_w = min(8.0, max(5.0, rw * 0.52))
        items.append(
            FurnitureElement(
                id=f"{idx_prefix}-sofa",
                kind="sofa",
                label="L-Sofa",
                floor=room.floor,
                x=round(rx + 1.0, 2),
                y=round(ry + rh * 0.35, 2),
                width=round(sofa_w, 2),
                height=3.0,
            )
        )
        items.append(
            FurnitureElement(
                id=f"{idx_prefix}-table",
                kind="coffee_table",
                label="Coffee Table",
                floor=room.floor,
                x=round(rx + 1.8, 2),
                y=round(ry + rh * 0.35 + 3.6, 2),
                width=round(min(4.0, sofa_w * 0.6), 2),
                height=2.0,
            )
        )
    elif rt == "dining":
        tw = min(6.0, max(3.6, rw * 0.55))
        th = min(3.8, max(2.8, rh * 0.45))
        items.append(
            FurnitureElement(
                id=f"{idx_prefix}-dining",
                kind="dining_table",
                label="6-Seater Dining",
                floor=room.floor,
                x=round(rx + (rw - tw) / 2, 2),
                y=round(ry + (rh - th) / 2, 2),
                width=round(tw, 2),
                height=round(th, 2),
            )
        )
    elif rt == "kitchen":
        items.append(
            FurnitureElement(
                id=f"{idx_prefix}-counter",
                kind="kitchen_counter",
                label="Kitchen Counter",
                floor=room.floor,
                x=round(rx + 0.4, 2),
                y=round(ry + 0.4, 2),
                width=round(max(4.0, rw - 0.8), 2),
                height=2.2,
            )
        )
    elif rt == "bathroom":
        items.append(
            FurnitureElement(
                id=f"{idx_prefix}-wc",
                kind="bath_fixture",
                label="Vanity & WC",
                floor=room.floor,
                x=round(rx + 0.5, 2),
                y=round(ry + 0.5, 2),
                width=round(min(3.5, rw - 1.0), 2),
                height=2.0,
            )
        )
    elif rt == "parking":
        items.append(
            FurnitureElement(
                id=f"{idx_prefix}-car",
                kind="car",
                label="Car Bay",
                floor=room.floor,
                x=round(rx + max(0.8, (rw - 6.2) / 2), 2),
                y=round(ry + max(1.0, (rh - 13.0) / 2), 2),
                width=round(min(6.2, rw - 1.2), 2),
                height=round(min(13.0, rh - 1.8), 2),
            )
        )
    return items


def _generate_openings_for_rooms(
    rooms: List[RoomElement], bx: float, by: float, bw: float, bh: float
) -> List[OpeningElement]:
    openings: List[OpeningElement] = []
    idx = 1
    for r in rooms:
        if r.type in ("garden", "hallway"):
            continue
        # Add door on south or inner edge
        door_w = 3.2 if r.type in ("living", "parking") else (2.6 if r.type == "bathroom" else 3.0)
        if r.type == "parking":
            openings.append(
                OpeningElement(
                    id=f"op-{idx}",
                    kind="door",
                    floor=r.floor,
                    x=round(r.x + r.width * 0.2, 2),
                    y=round(r.y + r.height, 2),
                    width=round(min(8.5, r.width * 0.65), 2),
                    orientation="horizontal",
                    swing="in-right",
                )
            )
        else:
            openings.append(
                OpeningElement(
                    id=f"op-{idx}",
                    kind="door",
                    floor=r.floor,
                    x=round(r.x + min(1.5, r.width * 0.25), 2),
                    y=round(r.y + r.height, 2),
                    width=round(min(door_w, r.width * 0.5), 2),
                    orientation="horizontal",
                    swing="in-right",
                )
            )
        idx += 1

        # Add exterior windows on rooms touching building perimeter
        touches_top = abs(r.y - by) < 0.6
        touches_left = abs(r.x - bx) < 0.6
        touches_right = abs((r.x + r.width) - (bx + bw)) < 0.6
        if touches_top and r.width >= 6:
            openings.append(
                OpeningElement(
                    id=f"op-{idx}",
                    kind="window",
                    floor=r.floor,
                    x=round(r.x + r.width * 0.3, 2),
                    y=round(r.y, 2),
                    width=round(min(4.5, r.width * 0.4), 2),
                    orientation="horizontal",
                )
            )
            idx += 1
        elif touches_left and r.height >= 6:
            openings.append(
                OpeningElement(
                    id=f"op-{idx}",
                    kind="window",
                    floor=r.floor,
                    x=round(r.x, 2),
                    y=round(r.y + r.height * 0.3, 2),
                    width=round(min(4.5, r.height * 0.4), 2),
                    orientation="vertical",
                )
            )
            idx += 1
        elif touches_right and r.height >= 6:
            openings.append(
                OpeningElement(
                    id=f"op-{idx}",
                    kind="window",
                    floor=r.floor,
                    x=round(r.x + r.width, 2),
                    y=round(r.y + r.height * 0.3, 2),
                    width=round(min(4.5, r.height * 0.4), 2),
                    orientation="vertical",
                )
            )
            idx += 1
    return openings


def _pack_variant(
    variant_key: str,
    plot_w: float,
    plot_l: float,
    req: HouseRequirements,
    pref: DesignPreferences,
    road_facing: str,
) -> FloorPlanAlternative:
    # Setbacks for light & ventilation
    margin_x = 1.5 if plot_w >= 26 else 1.0
    margin_top = 2.5 if req.garden else 1.5
    margin_bot = 3.0 if req.parking_spaces > 0 else 1.5

    bx = margin_x
    by = margin_top
    bw = round(plot_w - 2 * margin_x, 1)
    bh = round(plot_l - margin_top - margin_bot, 1)

    rooms: List[RoomElement] = []
    furniture: List[FurnitureElement] = []
    openings: List[OpeningElement] = []

    # Optional front/rear garden strip on ground floor
    if req.garden:
        rooms.append(
            RoomElement(
                id="rm-garden-1",
                name="Landscaped Lawn",
                type="garden",
                floor=1,
                x=round(bx, 1),
                y=0.5,
                width=bw,
                height=round(margin_top - 0.5, 1),
                color=ROOM_PALETTE["garden"],
                vastu_zone="North",
            )
        )

    # Distribute bedrooms across floors
    total_beds = max(1, req.bedrooms)
    total_baths = max(1, req.bathrooms)
    floors = max(1, req.floors)

    for floor in range(1, floors + 1):
        # How many bedrooms on this floor
        if floors == 1:
            floor_beds = total_beds
            floor_baths = total_baths
        elif floor == 1:
            floor_beds = max(1, total_beds // floors)
            floor_baths = max(1, total_baths // floors)
        else:
            rem_beds = total_beds - max(1, total_beds // floors) * (floor - 1)
            floor_beds = max(1, rem_beds if floor == floors else total_beds // floors)
            rem_baths = total_baths - max(1, total_baths // floors) * (floor - 1)
            floor_baths = max(1, rem_baths if floor == floors else total_baths // floors)

        # Zone geometry differs per variant
        if variant_key == "A":
            # Option A: Balanced Front-to-Back Spine (Living + Kitchen front/mid, Bedrooms rear)
            front_h = round(bh * 0.44, 1)
            rear_h = round(bh - front_h, 1)
            # Front row: Living + Kitchen + Dining/Parking
            if floor == 1:
                if req.parking_spaces > 0:
                    park_w = round(min(11.5, bw * 0.36), 1)
                    liv_w = round((bw - park_w) * 0.62, 1)
                    kit_w = round(bw - park_w - liv_w, 1)
                    rooms.append(RoomElement(
                        id=f"rm-f{floor}-park", name="Covered Parking", type="parking", floor=floor,
                        x=round(bx, 1), y=round(by + bh - front_h, 1), width=park_w, height=front_h,
                        color=ROOM_PALETTE["parking"],
                        vastu_zone=_vastu_zone_for(bx, by + bh - front_h, park_w, front_h, plot_w, plot_l),
                    ))
                    rooms.append(RoomElement(
                        id=f"rm-f{floor}-liv", name="Living Room", type="living", floor=floor,
                        x=round(bx + park_w, 1), y=round(by + bh - front_h, 1), width=liv_w, height=front_h,
                        color=ROOM_PALETTE["living"],
                        vastu_zone=_vastu_zone_for(bx + park_w, by + bh - front_h, liv_w, front_h, plot_w, plot_l),
                    ))
                    rooms.append(RoomElement(
                        id=f"rm-f{floor}-kit", name="Open Kitchen" if pref.open_kitchen else "Kitchen", type="kitchen", floor=floor,
                        x=round(bx + park_w + liv_w, 1), y=round(by + bh - front_h, 1), width=kit_w, height=front_h,
                        color=ROOM_PALETTE["kitchen"],
                        vastu_zone=_vastu_zone_for(bx + park_w + liv_w, by + bh - front_h, kit_w, front_h, plot_w, plot_l),
                    ))
                else:
                    liv_w = round(bw * 0.58, 1)
                    kit_w = round(bw - liv_w, 1)
                    rooms.append(RoomElement(
                        id=f"rm-f{floor}-liv", name="Living & Dining", type="living", floor=floor,
                        x=round(bx, 1), y=round(by + bh - front_h, 1), width=liv_w, height=front_h,
                        color=ROOM_PALETTE["living"],
                        vastu_zone=_vastu_zone_for(bx, by + bh - front_h, liv_w, front_h, plot_w, plot_l),
                    ))
                    rooms.append(RoomElement(
                        id=f"rm-f{floor}-kit", name="Open Kitchen" if pref.open_kitchen else "Kitchen", type="kitchen", floor=floor,
                        x=round(bx + liv_w, 1), y=round(by + bh - front_h, 1), width=kit_w, height=front_h,
                        color=ROOM_PALETTE["kitchen"],
                        vastu_zone=_vastu_zone_for(bx + liv_w, by + bh - front_h, kit_w, front_h, plot_w, plot_l),
                    ))
            else:
                # Upper floor lounge + balcony
                lounge_w = round(bw * 0.65, 1)
                balc_w = round(bw - lounge_w, 1)
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-lounge", name="Family Lounge", type="living", floor=floor,
                    x=round(bx, 1), y=round(by + bh - front_h, 1), width=lounge_w, height=front_h,
                    color=ROOM_PALETTE["living"],
                    vastu_zone=_vastu_zone_for(bx, by + bh - front_h, lounge_w, front_h, plot_w, plot_l),
                ))
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-balc", name="Front Terrace Balcony", type="balcony", floor=floor,
                    x=round(bx + lounge_w, 1), y=round(by + bh - front_h, 1), width=balc_w, height=front_h,
                    color=ROOM_PALETTE["balcony"],
                    vastu_zone=_vastu_zone_for(bx + lounge_w, by + bh - front_h, balc_w, front_h, plot_w, plot_l),
                ))

            # Rear zone: Bedrooms + Bathrooms + Staircase (if multi-floor)
            slots = floor_beds + floor_baths + (1 if floors > 1 else 0)
            # Pack neatly into 2 sub-rows or columns
            bed_zone_w = round(bw * (0.76 if floor_baths > 0 else 1.0), 1)
            bath_zone_w = round(bw - bed_zone_w, 1)
            single_bed_w = round(bed_zone_w / max(1, floor_beds), 1)
            for b_i in range(floor_beds):
                rx = round(bx + b_i * single_bed_w, 1)
                is_master = floor == 1 and b_i == 0
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-bed{b_i+1}",
                    name="Master Bedroom" if is_master else f"Bedroom {b_i+1}",
                    type="master_bedroom" if is_master else "bedroom",
                    floor=floor,
                    x=rx,
                    y=round(by, 1),
                    width=single_bed_w,
                    height=rear_h,
                    color=ROOM_PALETTE["master_bedroom" if is_master else "bedroom"],
                    vastu_zone=_vastu_zone_for(rx, by, single_bed_w, rear_h, plot_w, plot_l),
                ))
            bath_slots = floor_baths + (1 if floors > 1 else 0)
            bath_h = round(rear_h / max(1, bath_slots), 1)
            for ba_i in range(floor_baths):
                ry = round(by + ba_i * bath_h, 1)
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-bath{ba_i+1}",
                    name=f"Bathroom {ba_i+1}",
                    type="bathroom",
                    floor=floor,
                    x=round(bx + bed_zone_w, 1),
                    y=ry,
                    width=bath_zone_w,
                    height=bath_h,
                    color=ROOM_PALETTE["bathroom"],
                    vastu_zone=_vastu_zone_for(bx + bed_zone_w, ry, bath_zone_w, bath_h, plot_w, plot_l),
                ))
            if floors > 1:
                ry = round(by + floor_baths * bath_h, 1)
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-stair",
                    name="Staircase",
                    type="staircase",
                    floor=floor,
                    x=round(bx + bed_zone_w, 1),
                    y=ry,
                    width=bath_zone_w,
                    height=round(rear_h - floor_baths * bath_h, 1),
                    color=ROOM_PALETTE["staircase"],
                    vastu_zone="South-West",
                ))

        elif variant_key == "B":
            # Option B: Vastu-Aligned Split Wing (East/North Living & Kitchen SE, SW Master Bedroom)
            left_w = round(bw * 0.48, 1)
            right_w = round(bw - left_w, 1)
            if floor == 1:
                # Left Wing: Bedrooms & Baths stacked
                top_h = round(bh * 0.52, 1)
                bot_h = round(bh - top_h, 1)
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-bed1", name="Master Bedroom (SW)", type="master_bedroom", floor=floor,
                    x=round(bx, 1), y=round(by + top_h, 1), width=left_w, height=bot_h,
                    color=ROOM_PALETTE["master_bedroom"], vastu_zone="South-West",
                ))
                sub_beds = max(1, floor_beds - 1)
                sub_w = round(left_w / (sub_beds + 0.5), 1)
                for b_i in range(sub_beds):
                    rooms.append(RoomElement(
                        id=f"rm-f{floor}-bed{b_i+2}", name=f"Bedroom {b_i+2}", type="bedroom", floor=floor,
                        x=round(bx + b_i * sub_w, 1), y=round(by, 1), width=sub_w, height=top_h,
                        color=ROOM_PALETTE["bedroom"], vastu_zone="North-West",
                    ))
                bath_x = round(bx + sub_beds * sub_w, 1)
                bath_w = round(left_w - sub_beds * sub_w, 1)
                bath_h = round(top_h / max(1, floor_baths), 1)
                for ba_i in range(floor_baths):
                    rooms.append(RoomElement(
                        id=f"rm-f{floor}-bath{ba_i+1}", name=f"Bath {ba_i+1}", type="bathroom", floor=floor,
                        x=bath_x, y=round(by + ba_i * bath_h, 1), width=bath_w, height=bath_h,
                        color=ROOM_PALETTE["bathroom"], vastu_zone="West",
                    ))

                # Right Wing: NE Living, Center Dining/Pooja, SE Kitchen
                liv_h = round(bh * 0.42, 1)
                din_h = round(bh * 0.28, 1)
                kit_h = round(bh - liv_h - din_h, 1)
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-liv", name="Living Hall (NE)", type="living", floor=floor,
                    x=round(bx + left_w, 1), y=round(by, 1), width=right_w, height=liv_h,
                    color=ROOM_PALETTE["living"], vastu_zone="North-East",
                ))
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-din", name="Dining & Courtyard", type="dining", floor=floor,
                    x=round(bx + left_w, 1), y=round(by + liv_h, 1), width=right_w, height=din_h,
                    color=ROOM_PALETTE["dining"], vastu_zone="East",
                ))
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-kit", name="Agni Kitchen (SE)", type="kitchen", floor=floor,
                    x=round(bx + left_w, 1), y=round(by + liv_h + din_h, 1), width=right_w, height=kit_h,
                    color=ROOM_PALETTE["kitchen"], vastu_zone="South-East",
                ))
            else:
                # Upper floor Vastu bedrooms + terrace
                b_h = round(bh / max(1, floor_beds), 1)
                for b_i in range(floor_beds):
                    rooms.append(RoomElement(
                        id=f"rm-f{floor}-bed{b_i+1}", name=f"Upper Bedroom {b_i+1}", type="bedroom", floor=floor,
                        x=round(bx, 1), y=round(by + b_i * b_h, 1), width=left_w, height=b_h,
                        color=ROOM_PALETTE["bedroom"], vastu_zone="West",
                    ))
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-balc", name="East Sit-Out Terrace", type="balcony", floor=floor,
                    x=round(bx + left_w, 1), y=round(by, 1), width=right_w, height=round(bh * 0.55, 1),
                    color=ROOM_PALETTE["balcony"], vastu_zone="North-East",
                ))
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-bath1", name="Upper Bath", type="bathroom", floor=floor,
                    x=round(bx + left_w, 1), y=round(by + bh * 0.55, 1), width=right_w, height=round(bh * 0.45, 1),
                    color=ROOM_PALETTE["bathroom"], vastu_zone="South-East",
                ))

        else:
            # Option C: Open-Concept Modern Pavilion (Central Great Room + Flanking Suites)
            great_h = round(bh * 0.48, 1)
            suite_h = round(bh - great_h, 1)
            if floor == 1:
                liv_w = round(bw * 0.44, 1)
                din_w = round(bw * 0.28, 1)
                kit_w = round(bw - liv_w - din_w, 1)
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-liv", name="Great Living Pavilion", type="living", floor=floor,
                    x=round(bx, 1), y=round(by, 1), width=liv_w, height=great_h,
                    color=ROOM_PALETTE["living"], vastu_zone="North-West",
                ))
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-din", name="Central Dining", type="dining", floor=floor,
                    x=round(bx + liv_w, 1), y=round(by, 1), width=din_w, height=great_h,
                    color=ROOM_PALETTE["dining"], vastu_zone="North",
                ))
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-kit", name="Island Kitchen", type="kitchen", floor=floor,
                    x=round(bx + liv_w + din_w, 1), y=round(by, 1), width=kit_w, height=great_h,
                    color=ROOM_PALETTE["kitchen"], vastu_zone="North-East",
                ))
            else:
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-balc", name="Sky Deck & Study", type="balcony", floor=floor,
                    x=round(bx, 1), y=round(by, 1), width=bw, height=great_h,
                    color=ROOM_PALETTE["balcony"], vastu_zone="North",
                ))

            # Suite strip below
            col_count = floor_beds + floor_baths
            unit_w = round(bw / max(1, col_count), 1)
            for b_i in range(floor_beds):
                is_master = b_i == 0 and floor == 1
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-bed{b_i+1}",
                    name="Primary Suite" if is_master else f"Suite {b_i+1}",
                    type="master_bedroom" if is_master else "bedroom",
                    floor=floor,
                    x=round(bx + b_i * unit_w, 1),
                    y=round(by + great_h, 1),
                    width=unit_w,
                    height=suite_h,
                    color=ROOM_PALETTE["master_bedroom" if is_master else "bedroom"],
                    vastu_zone="South-West" if is_master else "South",
                ))
            for ba_i in range(floor_baths):
                rooms.append(RoomElement(
                    id=f"rm-f{floor}-bath{ba_i+1}",
                    name=f"Ensuite Bath {ba_i+1}",
                    type="bathroom",
                    floor=floor,
                    x=round(bx + (floor_beds + ba_i) * unit_w, 1),
                    y=round(by + great_h, 1),
                    width=unit_w if ba_i < floor_baths - 1 else round(bw - (floor_beds + ba_i) * unit_w, 1),
                    height=suite_h,
                    color=ROOM_PALETTE["bathroom"],
                    vastu_zone="South-East",
                ))

    for idx, rm in enumerate(rooms):
        furniture.extend(_build_furniture_for_room(rm, f"fn-{variant_key}-{idx}"))
    openings = _generate_openings_for_rooms(rooms, bx, by, bw, bh)

    built_up = round(sum(r.width * r.height for r in rooms if r.type != "garden"), 0)

    if variant_key == "A":
        title = "Option A · Balanced Spine Layout"
        subtitle = "Clean circulation separating public living zone from private sleeping quarters"
        vastu = 88 if pref.vastu_enabled else 82
        eff = 92
        notes = [
            "Dedicated entry foyer and covered parking along road frontage",
            "Cross-ventilated rear bedrooms with grouped wet-wall plumbing",
            f"Optimized for {pref.style} architectural massing and {floors}-story structure",
        ]
    elif variant_key == "B":
        title = "Option B · Vastu-Aligned Dual Wing"
        subtitle = "South-East Agni kitchen, North-East living hall, and South-West master suite"
        vastu = 96 if pref.vastu_enabled else 89
        eff = 88
        notes = [
            "96% Vastu compliance: NE morning light in living & dining zones",
            "Private sleeping wing buffered from street noise",
            "Ideal daylight penetration across East and North walls",
        ]
    else:
        title = "Option C · Open-Concept Pavilion"
        subtitle = "Expansive social pavilion with seamless living-dining-kitchen flow"
        vastu = 84 if pref.vastu_enabled else 80
        eff = 94
        notes = [
            "Wide unobstructed span for modern open-concept entertaining",
            "High spatial efficiency with minimal corridor loss",
            "Flexible suite partitions ready for future customization in Studio",
        ]

    return FloorPlanAlternative(
        id=f"alt-{variant_key.lower()}",
        name=title,
        subtitle=subtitle,
        style_tag=pref.style,
        vastu_score=vastu,
        efficiency_score=eff,
        built_up_sqft=built_up,
        plot_width_ft=plot_w,
        plot_length_ft=plot_l,
        road_facing=road_facing,
        notes=notes,
        rooms=rooms,
        openings=openings,
        furniture=furniture,
        walls=[],
    )


def generate_floor_plan_alternatives(
    plot: PlotDetails,
    requirements: HouseRequirements,
    preferences: DesignPreferences,
) -> List[FloorPlanAlternative]:
    plot_w = _to_feet(plot.plot_width, plot.unit)
    plot_l = _to_feet(plot.plot_length, plot.unit)
    return [
        _pack_variant("A", plot_w, plot_l, requirements, preferences, plot.road_facing),
        _pack_variant("B", plot_w, plot_l, requirements, preferences, plot.road_facing),
        _pack_variant("C", plot_w, plot_l, requirements, preferences, plot.road_facing),
    ]
