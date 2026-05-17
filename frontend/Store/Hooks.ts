import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "./Store";

// Use these two everywhere in the app instead of the raw hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T>(selector: (state: RootState) => T): T =>
    useSelector(selector);