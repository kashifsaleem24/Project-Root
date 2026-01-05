import React, { useState } from 'react';
import { AppBar, Box, Button, Container, Toolbar, Typography } from '@mui/material';

import { LoginPage } from './LoginPage.jsx';
import { TasksPage } from './TasksPage.jsx';
import { getSession, clearSession } from './session.js';

export function App() {
  const [session, setSession] = useState(() => getSession());

  const isAuthed = Boolean(session?.token);

  const onLogout = () => {
    clearSession();
    setSession(null);
  };

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Tasks
          </Typography>

          {isAuthed ? (
            <>
              <Typography variant="body2" sx={{ mr: 2 }}>
                {session.username}
                {session.role === 'admin' ? ' (admin)' : ''}
              </Typography>
              <Button color="inherit" onClick={onLogout}>
                Logout
              </Button>
            </>
          ) : null}
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 4 }}>
        {!isAuthed ? <LoginPage onLogin={setSession} /> : <TasksPage session={session} />}
      </Container>
    </Box>
  );
}
