"use strict";
require('dotenv').config()
const mysql = require("mysql2/promise");

function displayWarningMessage(warning) {
  switch (warning.Code) {
    case 1007:
      console.log(`Skipping Database Creation --> ${warning.Message}`);
      break;
    case 1050:
      console.log(`Skipping Table Creation --> ${warning.Message}`);
      break;
  }
}

async function getConnection() {
  return await mysql.createConnection({
    host: process.env.DB_HOST,
    //TODO make sure to change to the user you want to use
    user: process.env.DB_USER, //Your DB username
    //TODO make sure to change to the correct password for your user.
    password: process.env.DB_PASSWORD, //Your DB password
    port: process.env.DB_PORT
  });
}

async function makeDatabase(connection) {
  //TODO make sure to change yourdbnamehere
  const [result, _] = await connection.query(
    `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME};`
  );
  if (result && result.warningStatus > 0) {
    const [warningResult, _] = await connection.query("SHOW WARNINGS");
    displayWarningMessage(warningResult[0]);
  } else {
    console.log("Created Database!");
  }
}

async function makeThoughtsTable(connection) {
  const [result, _] = await connection.query(
      `CREATE TABLE IF NOT EXISTS ${process.env.DB_NAME}.thoughts (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      title VARCHAR(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
      description TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
      textpost LONGTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      fk_user_id INT UNSIGNED NOT NULL,
      PRIMARY KEY (id),
      INDEX idx_thoughts_user (fk_user_id ASC) VISIBLE,
      INDEX idx_thoughts_created_at (created_at ASC) VISIBLE,
      CONSTRAINT fk_thoughts_users
        FOREIGN KEY (fk_user_id)
        REFERENCES ${process.env.DB_NAME}.users (id)
        ON DELETE CASCADE
    )
    ENGINE = InnoDB`
  );

  if (result && result.warningStatus > 0) {
    const [warningResult, _] = await connection.query("SHOW WARNINGS");
    displayWarningMessage(warningResult[0]);
  } else {
    console.log("Created Thoughts Table!");
  }
}
async function makeUsersTable(connection) {
  const [result] = await connection.query(
      `CREATE TABLE IF NOT EXISTS \`${process.env.DB_NAME}\`.\`users\` (
                                                                         id INT UNSIGNED NOT NULL AUTO_INCREMENT,
                                                                         profilepicture VARCHAR(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
        username VARCHAR(64) COLLATE utf8mb4_unicode_ci NOT NULL,
        email VARCHAR(128) COLLATE utf8mb4_unicode_ci NOT NULL,
        display_name VARCHAR(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
        password VARCHAR(128) COLLATE utf8mb4_unicode_ci NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY username_UNIQUE (username),
        UNIQUE KEY email_UNIQUE (email)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  if (result && result.warningStatus > 0) {
    const [warningResult] = await connection.query("SHOW WARNINGS");
    displayWarningMessage(warningResult[0]);
  } else {
    console.log("Created Users Table!");
  }
}

async function makePostsTable(connection) {
  const [result, _] = await connection.query(
      // Posts Table SQL Goes here
      `
    CREATE TABLE IF NOT EXISTS ${process.env.DB_NAME}.posts (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      video VARCHAR(4096) NOT NULL,
      textpost TEXT NULL,
      thumbnail VARCHAR(4096) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT current_timestamp,
      fk_user_id INT UNSIGNED NOT NULL,
      PRIMARY KEY (id),
      UNIQUE INDEX id_UNIQUE (id ASC) VISIBLE,
      INDEX fk_to_users_table_idx (fk_user_id ASC) VISIBLE,
      CONSTRAINT fk_to_users_table
        FOREIGN KEY (fk_user_id)
        REFERENCES ${process.env.DB_NAME}.users (id)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
    ) ENGINE = InnoDB;
    `
  );
  if (result && result.warningStatus > 0) {
    const [warningResult, _] = await connection.query("SHOW WARNINGS");
    displayWarningMessage(warningResult[0]);
  } else {
    console.log("Created Posts Table!");
  }
}

async function makeCommentsTable(connection) {
  const [result, _] = await connection.query(
    // Comments Table SQL Goes here
    `
    CREATE TABLE IF NOT EXISTS ${process.env.DB_NAME}.comments (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      text TEXT NOT NULL,
      fk_post_id INT UNSIGNED NOT NULL,
      fk_user_id INT UNSIGNED NOT NULL,
      created_at TIMESTAMP NOT NULL,
      PRIMARY KEY (id),
      UNIQUE INDEX ID_UNIQUE (id ASC) VISIBLE,
      INDEX comment_author_idx (fk_user_id ASC) VISIBLE,
      INDEX comment_post_owner_idx (fk_post_id ASC) VISIBLE,
      CONSTRAINT comment_author
        FOREIGN KEY (fk_user_id)
        REFERENCES ${process.env.DB_NAME}.users (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
      CONSTRAINT comment_post_owner
        FOREIGN KEY (fk_post_id)
        REFERENCES ${process.env.DB_NAME}.posts (id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
    ) ENGINE = InnoDB;

    `
  );
  if (result && result.warningStatus > 0) {
    const [warningResult, _] = await connection.query("SHOW WARNINGS");
    displayWarningMessage(warningResult[0]);
  } else {
    console.log("Created Comments Table!");
  }
}

async function makeLikesTable(connection) {
  const [result, _] = await connection.query(
      // likes Table SQL Goes here
      `
    CREATE TABLE IF NOT EXISTS ${process.env.DB_NAME}.likes (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      fk_post_id INT UNSIGNED NOT NULL,
      fk_user_id INT UNSIGNED NOT NULL,
      created_at TIMESTAMP NOT NULL,
      PRIMARY KEY (id),
      UNIQUE INDEX id_UNIQUE (id ASC) VISIBLE,
      INDEX like_author_idx (fk_user_id ASC) VISIBLE,
      INDEX liked_post_idx (fk_post_id ASC) VISIBLE,
      CONSTRAINT like_author
        FOREIGN KEY (fk_user_id)
        REFERENCES ${process.env.DB_NAME}.users (id)
        ON DELETE NO ACTION
        ON UPDATE CASCADE,
      CONSTRAINT liked_post
        FOREIGN KEY (fk_post_id)
        REFERENCES ${process.env.DB_NAME}.posts (id)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
    ) ENGINE = InnoDB;
    `
  );
  if (result && result.warningStatus > 0) {
    const [warningResult, _] = await connection.query("SHOW WARNINGS");
    displayWarningMessage(warningResult[0]);
  } else {
    console.log("Created Likes Table!");
  }
}

(async function main() {
  let connection = null;
  try {
    connection = await getConnection();
    await makeDatabase(connection); // make DB
    //TODO make sure to change yourdbnamehere
    await connection.query(`USE ${process.env.DB_NAME}`); // set new DB to the current DB
    await makeUsersTable(connection); // try to make user table
    await makePostsTable(connection); // try to make posts table
    await makeCommentsTable(connection); // try to make comments table
    await makeLikesTable(connection) // try to make likes table
    await makeThoughtsTable(connection);
    connection.close();
    return;
  } catch (error) {
    console.error(error);
    if (connection != null) {
      connection.close();
    }
  }
})();
