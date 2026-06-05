from rest_framework.views import exception_handler


def api_exception_handler(exc, context):
    """Normalize DRF errors into a consistent envelope.

    Shape: {"errors": [{"code": "...", "field": "...", "message": "..."}]}
    """
    response = exception_handler(exc, context)
    if response is None:
        return response

    code = getattr(exc, "default_code", "error")
    errors = []
    data = response.data

    if isinstance(data, dict):
        for field, messages in data.items():
            if isinstance(messages, (list, tuple)):
                for message in messages:
                    errors.append({"code": code, "field": field, "message": str(message)})
            else:
                errors.append({"code": code, "field": field, "message": str(messages)})
    elif isinstance(data, (list, tuple)):
        for message in data:
            errors.append({"code": code, "field": None, "message": str(message)})
    else:
        errors.append({"code": code, "field": None, "message": str(data)})

    response.data = {"errors": errors}
    return response
