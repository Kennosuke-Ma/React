import { useEffect, useState } from "react";

function UserList() {
  const [users, setUsers] = useState([]);
  const [name, setName] = useState([]);
  const [age, setAge] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [departmentId, setDepartmentId] = useState([]);

  const fetchUsers = () => {
    fetch("http://localhost:3000/api/users")
      .then((res) => res.json())
      .then((data) => setUsers(data));
  };

  const fetchDepartments = () => {
    fetch("http://localhost:3000/api/departments")
      .then((res) => res.json())
      .then((data) => setDepartments(data));
  };

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, []);

  // User登録
  const handleRegister = async () => {
    if (!name.trim()) {
      alert("名前を入力してください");
      return;
    }

    const res = await fetch("http://localhost:3000/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: name,
        age: age,
        departmentId: departmentId
      }),
    });

    if (!res.ok) {
      alert("登録に失敗しました");
      return;
    }

    setName("");
    fetchUsers();
    alert("登録に成功しました");
  };

  return (
    <div>
      <h2>ユーザー一覧</h2>
      {/* 登録フォーム */}
      <div>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="名前を入力" />
        <input type="text" value={age} onChange={(e) => setAge(e.target.value)} placeholder="年齢を入力" />
        <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
          <option value="">部署を選択してください</option>
          {departments.map((department) => (
            <option key={department.department_id} value={department.department_id}>
              {department.department_name}
            </option>
          ))}
        </select>
        <button onClick={handleRegister}>登録</button>
      </div>


      {/* 一覧 */}
      <table border="1">
        {/* <thead>
          <tr>
            <th>ID</th>
            <th>名前</th>
            <th>年齢</th>
          </tr>
        </thead> */}

        <thead>
          <tr>
            {users.length > 0 && Object.keys(users[0]).map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              {Object.keys(users[0]).map((column) => (
                <td key={column}>{user[column] ?? ""}</td>
              ))}
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.age}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserList;