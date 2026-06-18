/**
 * CONTROLLER layer. Translates HTTP <-> service.
 *
 */
class UserController {
  constructor(userService) {
    this.service = userService;
  }

  create = async (req, res) => {
    const user = await this.service.create(req.body);
    res.status(201).json(user);
  };

  getById = async (req, res) => {
    const user = await this.service.getById(req.params.id);
    res.status(200).json(user);
  };

  list = async (req, res) => {
    const result = await this.service.list(req.query);
    res.status(200).json(result);
  };

  update = async (req, res) => {
    const user = await this.service.update(req.params.id, req.body);
    res.status(200).json(user);
  };

  remove = async (req, res) => {
    await this.service.remove(req.params.id);
    res.status(200).json({ message: 'User deleted' });
  };
}

export default UserController;
