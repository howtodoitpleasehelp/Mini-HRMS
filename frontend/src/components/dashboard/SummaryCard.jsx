import { Card } from "react-bootstrap";
import "./dashboard.css";

export default function SummaryCard({
    title,
    value,
    color = "primary",
}) {
    return (
        <Card className={`summary-card summary-${color}`}>
            <Card.Body>

                <Card.Title className="summary-title">
                    {title}
                </Card.Title>

                <h2 className="summary-value">
                    {value}
                </h2>

            </Card.Body>
        </Card>
    );
}