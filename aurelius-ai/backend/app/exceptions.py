class ForgeConfigError(Exception):
    """Raised when a required API key or service is not configured."""


class ForgeToolError(Exception):
    """Raised when an external tool call fails."""
