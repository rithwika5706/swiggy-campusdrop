export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        res.status(201).json({
            success: true,
            message: 'Registration API working'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        res.status(200).json({
            success: true,
            message: 'Login API working'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};