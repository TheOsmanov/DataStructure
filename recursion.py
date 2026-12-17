# AI-assisted learning example; review and explain every line before submission.
# The functions accept non-negative integers.

def factorial(n):
    """Return n! using recursion."""
    if type(n) is not int or n < 0:
        raise ValueError("n must be a non-negative integer")
    if n <= 1:                  # Base case: stop calling
        return 1
    return n * factorial(n - 1) # Recursive case: solve a smaller problem


def fibonacci(n):
    """Return the nth Fibonacci number using naive recursion."""
    if type(n) is not int or n < 0:
        raise ValueError("n must be a non-negative integer")
    if n <= 1:                  # Base cases: F(0)=0, F(1)=1
        return n
    # Combine two smaller results.
    return fibonacci(n - 1) + fibonacci(n - 2)


if __name__ == "__main__":
    print("factorial(5) =", factorial(5))
    print("fibonacci(6) =", fibonacci(6))
