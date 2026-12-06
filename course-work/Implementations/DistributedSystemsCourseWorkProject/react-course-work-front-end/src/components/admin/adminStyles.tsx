export const adminFieldSx = {
	"& .MuiInputBase-input": { color: "rgb(230, 230, 230)", caretColor: "rgb(230, 230, 230)" },
	"& .MuiInputLabel-root": { color: "rgb(150, 150, 150)" },
	"& .MuiInputLabel-root.Mui-focused": { color: "rgb(200, 200, 200)" },
	"& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline": { borderColor: "rgb(60, 60, 60)" },
	"& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgb(110, 110, 110)" },
	"& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "rgb(200, 200, 200)" },
	"& .MuiSelect-icon": { color: "rgb(200, 200, 200)" },
	"& .MuiFormHelperText-root": { color: "rgb(130, 130, 130)" },
} as const;

export const selectMenuProps = {
	slotProps: {
		paper: {
			sx: {
				backgroundColor: "rgb(25, 25, 25)",
				border: "1px solid rgb(60, 60, 60)",
				"& .MuiMenuItem-root": {
					color: "rgb(200, 200, 200)",
					"&:hover": { backgroundColor: "rgb(45, 45, 45)" },
					"&.Mui-selected": { backgroundColor: "rgb(50, 50, 50)" },
				},
			},
		},
	},
};

export const outlinedButtonSx = {
	color: "rgb(200, 200, 200)",
	borderColor: "rgb(70, 70, 70)",
	textTransform: "none",
	"&:hover": { borderColor: "rgb(120, 120, 120)", backgroundColor: "rgba(255, 255, 255, 0.05)" },
	"&.Mui-disabled": { color: "rgb(100, 100, 100)", borderColor: "rgb(50, 50, 50)" },
} as const;

export const primaryButtonSx = {
	backgroundColor: "rgb(200, 200, 200)",
	color: "rgb(30, 30, 30)",
	textTransform: "none",
	fontWeight: 600,
	"&:hover": { backgroundColor: "rgb(230, 230, 230)" },
	"&.Mui-disabled": { backgroundColor: "rgb(60, 60, 60)", color: "rgb(120, 120, 120)" },
} as const;

export const switchSx = {
	"& .MuiSwitch-switchBase.Mui-checked": { color: "rgb(200, 200, 200)" },
	"& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "rgb(150, 150, 150)" },
} as const;

export const dialogPaperSx = {
	backgroundColor: "rgb(20, 20, 20)",
	color: "rgb(220, 220, 220)",
	border: "3px solid rgb(40, 40, 40)",
	borderRadius: "8px",
} as const;

export const tableSx = {
	"& .MuiTableCell-root": { color: "rgb(200, 200, 200)", borderColor: "rgb(40, 40, 40)" },
	"& .MuiTableHead-root .MuiTableCell-root": {
		color: "rgb(140, 140, 140)",
		fontWeight: 600,
		textTransform: "uppercase",
		letterSpacing: 1,
		fontSize: "0.8rem",
	},
	"& .MuiTableRow-hover:hover": { backgroundColor: "rgb(25, 25, 25) !important" },
} as const;

export const qtyButtonSx = {
	color: "rgb(200, 200, 200)",
	"&.Mui-disabled": { color: "rgb(80, 80, 80)" },
} as const;
