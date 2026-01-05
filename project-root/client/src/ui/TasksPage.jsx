import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

import { apiCreateTask, apiDeleteTask, apiGetTasks } from './api.js';

export function TasksPage({ session }) {
  const isAdmin = session.role === 'admin';

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const canDeleteTask = useMemo(() => {
    return (task) => {
      if (isAdmin) return true;
      return task.createdBy === session.username;
    };
  }, [isAdmin, session.username]);

  const load = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiGetTasks(session.token);
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const created = await apiCreateTask(session.token, {
        title,
        description: description.trim() ? description : undefined
      });
      setTasks((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err?.message || 'Failed to create task');
    } finally {
      setCreating(false);
    }
  };

  const onDelete = async (taskId) => {
    setError('');
    try {
      await apiDeleteTask(session.token, taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      setError(err?.message || 'Failed to delete task');
    }
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h5" gutterBottom>
          Task listing
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {isAdmin ? 'Admin: seeing all tasks.' : 'User: seeing only your tasks.'}
        </Typography>
      </Box>

      <Paper sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Typography variant="h6">Create a task</Typography>
          <Box component="form" onSubmit={onCreate} noValidate>
            <Stack spacing={2}>
              <TextField
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                fullWidth
                multiline
                minRows={3}
              />
              <Box>
                <Button type="submit" variant="contained" disabled={creating || !title.trim()}>
                  {creating ? 'Creating…' : 'Create'}
                </Button>
              </Box>
            </Stack>
          </Box>
        </Stack>
      </Paper>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Paper sx={{ p: 2 }}>
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="h6">Tasks</Typography>
            <Button variant="outlined" onClick={load} disabled={loading}>
              Refresh
            </Button>
          </Stack>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : tasks.length === 0 ? (
            <Typography color="text.secondary">No tasks.</Typography>
          ) : (
            <Stack divider={<Divider flexItem />} spacing={1}>
              {tasks.map((t) => (
                <Box key={t.id} sx={{ py: 1 }}>
                  <Stack direction="row" spacing={2} alignItems="flex-start">
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography variant="subtitle1" sx={{ wordBreak: 'break-word' }}>
                        {t.title}
                      </Typography>
                      {t.description ? (
                        <Typography
                          variant="body2"
                          sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                        >
                          {t.description}
                        </Typography>
                      ) : null}
                      <Typography variant="caption" color="text.secondary">
                        Created by: {t.createdBy}
                      </Typography>
                    </Box>

                    {canDeleteTask(t) ? (
                      <IconButton aria-label="Delete" onClick={() => onDelete(t.id)}>
                        <DeleteIcon />
                      </IconButton>
                    ) : null}
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
}
