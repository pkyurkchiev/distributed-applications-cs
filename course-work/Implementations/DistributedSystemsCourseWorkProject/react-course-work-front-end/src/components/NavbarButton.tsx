import { useState, useRef, useEffect } from "react";
import { Button, Popper, Paper, MenuList, MenuItem, ClickAwayListener } from "@mui/material";
import { useNavigate } from "react-router-dom";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

export interface PathProps {
    name: string;
    path: string;
}

interface NavbarButtonComponentProps {
    values: PathProps[];
    title: string;
}

function NavbarButton({ values, title }: NavbarButtonComponentProps) {
    const navigate = useNavigate();

    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
    const open = Boolean(anchorEl);

    const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
        if (timeout.current) clearTimeout(timeout.current);
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        timeout.current = setTimeout(() => {
            setAnchorEl(null);
        }, 120);
    };

    useEffect(() => {
        return () => {
            if (timeout.current) clearTimeout(timeout.current);
        };
    }, []);

    return (
        <ClickAwayListener onClickAway={() => setAnchorEl(null)}>
            <div>
                <Button
                    onMouseEnter={handleOpen}
                    onMouseLeave={handleClose}
                    onClick={handleOpen}
                    endIcon={<ArrowDropDownIcon />}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    sx={{
                        height: 60,
                        width: 180,
                        fontSize: "1.5rem",
                        fontWeight: 300,
                        color: "rgb(200, 200, 200)",
                        border: "1px solid rgb(50, 50, 50)",
                        borderRadius: 1,
                        backgroundColor: "rgb(10, 10, 10)",
                        textTransform: "none",
                        "&:hover": {
                            borderColor: "rgb(90, 90, 90)",
                            backgroundColor: "rgb(10, 10, 10)",
                        },
                    }}
                    variant="outlined"
                >
                    {title}
                </Button>

                <Popper
                    open={open}
                    anchorEl={anchorEl}
                    placement="bottom-start"
                    sx={{ zIndex: 1300 }}
                >
                    <Paper
                        onMouseEnter={() => {
                            if (timeout.current) clearTimeout(timeout.current);
                        }}
                        onMouseLeave={handleClose}
                        sx={{
                            width: 180,
                            mt: 1.5,
                            backgroundColor: "rgb(10, 10, 10)",
                            border: "1px solid rgb(50, 50, 50)",
                            borderRadius: 0,
                        }}
                    >
                        <MenuList>
                            {values.map((p) => (
                                <MenuItem
                                    key={p.path}
                                    onClick={() => {
                                        setAnchorEl(null);
                                        navigate(p.path);
                                    }}
                                    sx={{
                                        color: "rgb(200, 200, 200)",
                                        fontSize: "1.15rem",
                                        fontWeight: 300,
                                        "&:hover": {
                                            backgroundColor: "rgb(30, 30, 30)",
                                        },
                                    }}
                                >
                                    {p.name}
                                </MenuItem>
                            ))}
                        </MenuList>
                    </Paper>
                </Popper>
            </div>
        </ClickAwayListener>
    );
}

export default NavbarButton;