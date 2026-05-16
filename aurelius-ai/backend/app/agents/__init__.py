from app.agents.planner import PlannerAgent
from app.agents.research import ResearchAgent
from app.agents.product_manager import ProductManagerAgent
from app.agents.architect import TechnicalArchitectAgent
from app.agents.execution import ExecutionAgent
from app.agents.marketing import MarketingAgent
from app.agents.monitoring import MonitoringAgent
from app.agents.website_generator import WebsiteGeneratorAgent

AGENT_REGISTRY = {
    "planner": PlannerAgent,
    "research": ResearchAgent,
    "product_manager": ProductManagerAgent,
    "technical_architect": TechnicalArchitectAgent,
    "execution": ExecutionAgent,
    "marketing": MarketingAgent,
    "monitoring": MonitoringAgent,
    "website_generator": WebsiteGeneratorAgent,
}
