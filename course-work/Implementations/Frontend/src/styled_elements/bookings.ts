import styled from "@emotion/styled";
import { Box } from "@mui/material";
import { TextBox } from "./login_page_components";

export const BookingsPageBody = styled(Box)({
    gap: "25px",
    display: "flex",
    flexDirection: "row",
    color: "white",
    "& .MuiInputBase-input": {
        color: "white",
    },
});

export const Controls = styled(Box)({
    display: "flex",
    flexDirection: "column"
});

export const StyledTextBox = styled(TextBox)({
    outlineColor: "white"
});

export const StyledBox = styled(Box)({
    display: "flex",
    flexDirection: "row"
});

export const StyledBoxColumn = styled(Box)({
    display: "flex",
    flexDirection: "column"
});