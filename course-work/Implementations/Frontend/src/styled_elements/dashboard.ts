import { styled } from "@mui/material/styles";
import Table from "@mui/material/Table";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import { TextField } from "@mui/material";

export const CustomSelect = styled(TextField)({
    margin: "10px",
    minWidth: 180,
    "& .MuiOutlinedInput-root": {
        "& fieldset": { borderColor: "white" },        // default border
        "&:hover fieldset": { borderColor: "white" },   // hover
        "&.Mui-focused fieldset": { borderColor: "white" }, // focused
    },
    "& .MuiInputLabel-root": { color: "white" },        // label
    "& .MuiInputLabel-root.Mui-focused": { color: "white" },
    "& .MuiSelect-select": { color: "white" },          // selected text
    "& .MuiSvgIcon-root": { color: "white" },
});

// GitHub color tokens
const GH = {
    borderDefault: "#d0d7de",
    borderMuted: "#d8dee4",
    canvasDefault: "#ffffff",
    canvasSubtle: "#f6f8fa",
    canvasInset: "#f6f8fa",
    fgDefault: "#1f2328",
    fgMuted: "#656d76",
    accentFg: "#0969da",
    rowHover: "#f6f8fa",
    headerBg: "#f6f8fa",
    headerFg: "#1f2328",
};

export const GhTable = styled(Table)({
    width: "100%",
    borderCollapse: "collapse",
    borderSpacing: 0,
    fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
    fontSize: "14px",
    lineHeight: "1.5",
    color: GH.fgDefault,
    backgroundColor: GH.canvasDefault,
    // Rounded outer border like GitHub
    border: `1px solid ${GH.borderDefault}`,
    borderRadius: "6px",
    overflow: "hidden",
});

export const GhTableHead = styled("thead")({
    backgroundColor: GH.headerBg,
});

export const GhTableBody = styled("tbody")({
    backgroundColor: GH.canvasDefault,
});

export const GhTableRow = styled(TableRow)(({ theme }) => ({
    // Zebra striping like GitHub
    "&:nth-of-type(odd)": {
        backgroundColor: GH.canvasDefault,
    },
    "&:nth-of-type(even)": {
        backgroundColor: GH.canvasSubtle,
    },
    // Subtle hover
    "&:hover": {
        backgroundColor: GH.rowHover,
    },
    // Bottom border between rows
    "&:not(:last-of-type) td": {
        borderBottom: `1px solid ${GH.borderMuted}`,
    },
}));

export const GhTableCell = styled(TableCell)(({ align }) => ({
    padding: "6px 13px",
    border: "none",
    borderRight: `1px solid ${GH.borderMuted}`,
    color: GH.fgDefault,
    fontSize: "14px",
    lineHeight: "1.5",
    textAlign: align || "left",
    verticalAlign: "top",

    // Remove right border on last cell
    "&:last-of-type": {
        borderRight: "none",
    },

    // Header cells
    "th&": {
        fontWeight: 600,
        color: GH.headerFg,
        backgroundColor: GH.headerBg,
        borderBottom: `1px solid ${GH.borderDefault}`,
        whiteSpace: "nowrap",
    },

    // Inline code inside cells (GitHub-style)
    "& code": {
        padding: "0.2em 0.4em",
        margin: 0,
        fontSize: "85%",
        backgroundColor: "rgba(175, 184, 193, 0.2)",
        borderRadius: "6px",
        fontFamily:
            'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
    },

    // Links
    "& a": {
        color: GH.accentFg,
        textDecoration: "none",
        "&:hover": {
            textDecoration: "underline",
        },
    },
}));