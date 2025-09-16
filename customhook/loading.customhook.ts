import { HttpError } from "@exception";
import React from "react";

export const useLoading = <TError extends Error = Error>() => {
    const [loading, setLoading] = React.useState(false);
    // const [dataFetching, setDataFetching] = React.useState<unknown>(null);
    const [errorFetching, setErrorFetching] = React.useState<TError | null>();

    const startFetching = async <TDataFetching>(fetching: (param? : any) => Promise<TDataFetching | null>) :Promise<TDataFetching | null> => {
        setLoading(true);
        // setDataFetching(null);
        setErrorFetching(null);
        try {
            const result  = await fetching();
            // setDataFetching(result);
            return result;
        } catch (error) {
            setErrorFetching(error as TError);
            console.log("CustomHook Error: ", error);
            return null;
        } finally {
            setLoading(false);
        }
    }

    return {
        loading,
        startFetching,
        // dataFetching,
        errorFetching
    }
}