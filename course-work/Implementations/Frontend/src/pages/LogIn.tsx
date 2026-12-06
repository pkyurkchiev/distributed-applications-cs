import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useFormik } from "formik";
import { login, } from "../services/login_service";
import { ButtonsBox, FormBody, PageBody, TextBox } from "../styled_elements/login_page_components";
import { Box, Button, CircularProgress } from "@mui/material";


function LogIn() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const form = useFormik({
        initialValues: {
            username: "",
            password: ""
        },

        onSubmit: async (values) => {
            try {
                setIsLoading(true);
                const data = await login(values.username, values.password);

                if (!data) {
                    setError("Invalid username or password");
                    return;
                }

                localStorage.setItem("accessToken", data.accessToken);
                localStorage.setItem("user", JSON.stringify(data.user));
                localStorage.setItem("userName", JSON.stringify(data.user.username));
                localStorage.setItem("userRole", data.user.role);

                navigate("/home");
            }
            catch (error) {
                console.log(error);
            }
            finally {
                setIsLoading(false);
            }

        }
    })

    return (
        <PageBody>
            <FormBody
                onSubmit={form.handleSubmit}>
                <h1>Uni room reservations</h1>
                <h1>Login:</h1>
                <TextBox
                    placeholder="Username"
                    name="username"
                    type="text"
                    value={form.values.username}
                    onChange={form.handleChange}
                    slotProps={{ htmlInput: { maxLength: 50 } }} />
                <TextBox
                    placeholder="Password"
                    name="password"
                    type="password"
                    value={form.values.password}
                    onChange={form.handleChange}
                    slotProps={{ htmlInput: { maxLength: 100 } }}
                />
                <ButtonsBox>
                    <Button
                        onClick={() => { navigate("/register") }}>Register</Button>
                    <Button type="submit">
                        {isLoading ? <CircularProgress></CircularProgress> : "Login"}
                    </Button>
                </ButtonsBox>
            </FormBody>
            {error ? <Box>{error}</Box> : <></>}
        </PageBody>
    );
}

export default LogIn;