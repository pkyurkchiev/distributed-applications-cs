import { useNavigate } from "react-router-dom";
import { ButtonsBox, FormBody, PageBody, TextBox } from "../styled_elements/login_page_components";
import { useState } from "react";
import { useFormik } from "formik";
import { login, register, type UserModel } from "../services/login_service";
import { Box, Button, CircularProgress } from "@mui/material";

function RegisterPage() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [registrationFailed, setRegistrationFailed] = useState(false);

    const form = useFormik({
        initialValues: {
            username: "",
            password: "",
            email: "",
            fullName: ""
        },

        onSubmit: async (values) => {
            try {
                setRegistrationFailed(false);
                const user: UserModel = {
                    username: values.username,
                    password: values.password,
                    email: values.email,
                    fullName: values.fullName
                };
                const res = await register(user);
                if (res.error != null) {
                    console.log("Register did not work");
                    setRegistrationFailed(true);
                }
                else {
                    navigate("/home");
                }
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
            <h1>Uni room reservations</h1>
            <h1>Register:</h1>
            <FormBody
                onSubmit={form.handleSubmit}>
                <TextBox
                    placeholder="username"
                    name="username"
                    type="username"
                    value={form.values.username}
                    onChange={form.handleChange} />
                <TextBox
                    placeholder="Email"
                    name="email"
                    type="email"
                    value={form.values.email}
                    onChange={form.handleChange} />
                <TextBox
                    placeholder="Password"
                    name="password"
                    type="password"
                    value={form.values.password}
                    onChange={form.handleChange} />
                <TextBox
                    placeholder="Full name"
                    name="fullName"
                    type="text"
                    value={form.values.fullName}
                    onChange={form.handleChange} />
                <ButtonsBox>
                    <Button
                        onClick={() => { navigate("/login") }}>Login</Button>
                    <Button type="submit">
                        {isLoading ? <CircularProgress></CircularProgress> : "Register"}
                    </Button>
                </ButtonsBox>
            </FormBody>
            {registrationFailed ? <Box>Registration Failed</Box> : <></>}
        </PageBody>
    )
}

export default RegisterPage;