from tools.content_styles.plain.style import PlainStyle


class DefaultStyle(PlainStyle):
    text_class = "mb-3"

    def heading(self, level: int, inner_html: str) -> str:
        if level == 2:
            return f'<h3 class="mb-3">{inner_html}</h3>'
        if level == 3:
            return f'<h4 class="mb-2">{inner_html}</h4>'
        if level == 4:
            return f'<h5 class="mb-2">{inner_html}</h5>'
        return super().heading(level, inner_html)


def create() -> DefaultStyle:
    return DefaultStyle()
