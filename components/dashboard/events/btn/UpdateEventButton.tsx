"use client";
import { useState } from "react";

import UpdateDetailEventButton from "./UpdateDetailEventButton";

export function UpdateEventButton({ item }: { item: any }) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <UpdateDetailEventButton
                open={open}
                setOpen={setOpen}
                event={item}
            />
        </>
    );
}
