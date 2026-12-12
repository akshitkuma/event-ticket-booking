function formatEvent(event) {
    const {
        ticketPricePaise,
        deletedAt,
        ...details
    } = event;

    return {
        ...details,
        ticketPrice: ticketPricePaise / 100
    };
}

module.exports = formatEvent;