import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { QUERY_KEY } from "../exports/constants";

// HOOK: referenced from AI; this function, as well as Tanstack Query,
// stops from fetching the same previous value of server time, and allows
// to receive freshly fetched value upon restoring a closed tab.
export default function useRefetchOnTabRestore() {
    const queryClient = useQueryClient();

    useEffect(() => {
        const handlePageShow = (e: PageTransitionEvent) => {
            const entry = performance.getEntriesByType("navigation")[0] as | PerformanceNavigationTiming | undefined;
            
            if (e.persisted || entry?.type === "back_forward") {
                queryClient.removeQueries({ queryKey: QUERY_KEY });
            }    
        };

        // Pageshow addevent listener
        window.addEventListener("pageshow", handlePageShow);

        return () => {
            window.removeEventListener("pageshow", handlePageShow);
        }
    }, [queryClient]);

    return null;
}