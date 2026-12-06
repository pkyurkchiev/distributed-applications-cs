import { styled } from "@mui/material/styles";
import { Box, TextField } from "@mui/material";

export const PageBody = styled(Box)({
    background: "#0d1117",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minHeight: "100vh",
    padding: "0 24px",
    boxSizing: "border-box",
    fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
    color: "#e6edf3",
});

export const FormBody = styled("form")({
    background: "#161b22",
    border: "1px solid #30363d",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
    width: "100%",
    maxWidth: "480px",        // 👈 bigger card (was 340px)
    padding: "40px",           // 👈 roomier interior (was 20px)
    boxSizing: "border-box",
    boxShadow: "0 0 0 1px rgba(240, 246, 252, 0.1), 0 8px 24px rgba(1, 4, 9, 0.5)",
});

export const ButtonsBox = styled(Box)({
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: "16px",
    marginTop: "8px",
});

export const TextBox = styled(TextField)({
    "& .MuiInputBase-input": {
        color: "#e6edf3",                    // typed text white
    },
    "& .MuiInputLabel-root": {
        color: "#8b949e",                    // label gray
    },
    "& .MuiInputLabel-root.Mui-focused": {
        color: "#58a6ff",                    // label on focus (GitHub blue)
    },
    "& .MuiOutlinedInput-root": {
        "& fieldset": {
            borderColor: "#30363d",            // default border
        },
        "&:hover fieldset": {
            borderColor: "#8b949e",            // hover border
        },
        "&.Mui-focused fieldset": {
            borderColor: "#58a6ff",            // focus border
        },
    },
    "& input::placeholder": {
        color: "#6e7681",                    // placeholder
        opacity: 1,
    },
    // Chrome autofill fix
    "& input:-webkit-autofill": {
        WebkitBoxShadow: "0 0 0 100px #161b22 inset",
        WebkitTextFillColor: "#e6edf3",
        caretColor: "#e6edf3",
        transition: "background-color 5000s ease-in-out 0s",
    },
});