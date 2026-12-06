import { Button } from "@mui/material";

function HomePage() {



    return (
        <>
            <h1>Home</h1>
            <Button onClick={() => {
                localStorage.removeItem("user");
            }}>logout</Button>
        </>
    );
}

export default HomePage;