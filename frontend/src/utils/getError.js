export default function getError(error) {
    const message = error.response?.data?.message;

    if (typeof message === "string") {
        return message;
    }

    if (!error.response) {
        return "Unable to connect to the server. Please try again.";
    }

    return "Something went wrong. Please try again.";
}