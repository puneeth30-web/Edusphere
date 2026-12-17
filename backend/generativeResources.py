"""
Install the Google AI Python SDK

$ pip install google-generativeai

See the getting started guide for more information:
https://ai.google.dev/gemini-api/docs/get-started/python
"""

import os

import google.generativeai as genai

genai.configure(api_key=os.environ["GEMINI_API_KEY"])



def generate_resources(course, knowledge_level, description, time):
    prompt = (
        f"You are an AI tutor. Create a learning resource for {course}. "
        f"Knowledge level: {knowledge_level}. "
        f"Topic description: {description}. "
        f"Available learning time: {time}. "
        "Provide a clear explanation, important concepts, examples, "
        "and practice questions. Format the response in readable sections."
    )

    try:
        model = genai.GenerativeModel("gemini-3.6-flash")
        response = model.generate_content(prompt)
        if response and response.text:
            return response.text

    except Exception as error:
        print(f"Gemini resource generation failed: {error}")

    # Fallback resources when the AI API is unavailable
    return f"""
    # {course}

    ## Learning objective
    Understand the fundamentals of {description}.

    ## 1. Introduction
    Start by learning the basic meaning and purpose of {description}.

    ## 2. Important concepts
    - Learn the key terminology.
    - Understand the main principles.
    - Review simple examples related to {course}.

    ## 3. Practice
    1. Explain {description} in your own words.
    2. Write down three important concepts you learned.
    3. Create a simple example related to {course}.

    ## 4. Revision
    Review your notes and practise explaining the topic without looking
    at your notes.

    Knowledge level: {knowledge_level}
    Suggested learning time: {time}
    """
